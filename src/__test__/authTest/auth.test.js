import { jest } from "@jest/globals";

const bcryptHashMock = jest.fn();
const bcryptCompareMock = jest.fn();
const jwtSignMock = jest.fn();

jest.unstable_mockModule("bcrypt", () => ({
    default: {
        hash: bcryptHashMock,
        compare: bcryptCompareMock
    }
}));

jest.unstable_mockModule("jsonwebtoken", () => ({
    default: {
        sign: jwtSignMock
    }
}));

const { AuthServices } = await import("../../auth/services/auth.services.js");
const { ROLES, TENANT_STATUS } = await import("../../constants/constants.js");

const createRepository = () => ({
    createUser: jest.fn(),
    findUserByEmailWithPassword: jest.fn(),
    findTenantById: jest.fn()
});

const originalJwtSecret = process.env.JWT_SECRET;

describe("AuthServices", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.JWT_SECRET = "test-secret";
        bcryptHashMock.mockResolvedValue("hashed-password");
        bcryptCompareMock.mockResolvedValue(true);
        jwtSignMock.mockReturnValue("signed-token");
    });

    afterAll(() => {
        if (originalJwtSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = originalJwtSecret;
        }
    });

    describe("register", () => {
        it("creates a user with normalized email and hashed password", async () => {
            const repository = createRepository();
            const createdUser = { _id: "user-1", email: "jane.doe@example.com" };
            repository.createUser.mockResolvedValue(createdUser);
            const service = new AuthServices(repository);

            await expect(service.register({
                name: "Jane Doe",
                email: "  Jane.Doe@Example.COM ",
                password: "secret123",
                role: ROLES.CASHIER
            })).resolves.toEqual(createdUser);

            expect(bcryptHashMock).toHaveBeenCalledWith("secret123", 10);
            expect(repository.createUser).toHaveBeenCalledWith({
                name: "Jane Doe",
                email: "jane.doe@example.com",
                password: "hashed-password",
                role: ROLES.CASHIER
            });
        });

        it("rejects a duplicate email", async () => {
            const repository = createRepository();
            repository.createUser.mockRejectedValue({
                code: 11000,
                keyPattern: { email: 1 }
            });
            const service = new AuthServices(repository);

            await expect(service.register({
                name: "Jane Doe",
                email: "jane.doe@example.com",
                password: "secret123",
                role: ROLES.CASHIER
            })).rejects.toMatchObject({
                statusCode: 409,
                message: "A user with this email already exists"
            });
        });

        it("preserves unexpected registration errors", async () => {
            const repository = createRepository();
            const error = new Error("Database unavailable");
            repository.createUser.mockRejectedValue(error);
            const service = new AuthServices(repository);

            await expect(service.register({
                name: "Jane Doe",
                email: "jane.doe@example.com",
                password: "secret123",
                role: ROLES.CASHIER
            })).rejects.toBe(error);
        });
    });

    describe("login", () => {
        it("rejects an unknown email", async () => {
            const repository = createRepository();
            repository.findUserByEmailWithPassword.mockResolvedValue(null);
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "  Missing@Example.COM ",
                password: "secret123"
            })).rejects.toMatchObject({
                statusCode: 401,
                message: "Invalid email or password"
            });

            expect(repository.findUserByEmailWithPassword)
                .toHaveBeenCalledWith("missing@example.com");
            expect(bcryptCompareMock).not.toHaveBeenCalled();
        });

        it("rejects an incorrect password", async () => {
            const repository = createRepository();
            repository.findUserByEmailWithPassword.mockResolvedValue({
                _id: { toString: () => "user-1" },
                password: "hashed-password",
                role: ROLES.SUPER_ADMIN
            });
            bcryptCompareMock.mockResolvedValue(false);
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "admin@example.com",
                password: "wrong-password"
            })).rejects.toMatchObject({
                statusCode: 401,
                message: "Invalid email or password"
            });

            expect(jwtSignMock).not.toHaveBeenCalled();
        });

        it("logs in a super admin without looking up a tenant", async () => {
            const repository = createRepository();
            const user = {
                _id: { toString: () => "super-admin-1" },
                password: "hashed-password",
                role: ROLES.SUPER_ADMIN,
                tenantId: undefined
            };
            repository.findUserByEmailWithPassword.mockResolvedValue(user);
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "  Super@Example.COM ",
                password: "secret123"
            })).resolves.toEqual({
                token: "signed-token",
                user
            });

            expect(repository.findTenantById).not.toHaveBeenCalled();
            expect(jwtSignMock).toHaveBeenCalledWith(
                {
                    id: "super-admin-1",
                    role: ROLES.SUPER_ADMIN,
                    tenantId: null
                },
                "test-secret",
                { expiresIn: "1d" }
            );
        });

        it("logs in an admin from an active tenant", async () => {
            const repository = createRepository();
            const user = {
                _id: { toString: () => "admin-1" },
                password: "hashed-password",
                role: ROLES.ADMIN,
                tenantId: "tenant-1"
            };
            repository.findUserByEmailWithPassword.mockResolvedValue(user);
            repository.findTenantById.mockResolvedValue({
                _id: "tenant-1",
                status: TENANT_STATUS.ACTIVE
            });
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "admin@example.com",
                password: "secret123"
            })).resolves.toEqual({
                token: "signed-token",
                user
            });

            expect(repository.findTenantById).toHaveBeenCalledWith("tenant-1");
            expect(jwtSignMock).toHaveBeenCalledWith(
                {
                    id: "admin-1",
                    role: ROLES.ADMIN,
                    tenantId: "tenant-1"
                },
                "test-secret",
                { expiresIn: "1d" }
            );
        });

        it("rejects a user when the tenant is missing", async () => {
            const repository = createRepository();
            repository.findUserByEmailWithPassword.mockResolvedValue({
                _id: { toString: () => "cashier-1" },
                password: "hashed-password",
                role: ROLES.CASHIER,
                tenantId: "missing-tenant"
            });
            repository.findTenantById.mockResolvedValue(null);
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "cashier@example.com",
                password: "secret123"
            })).rejects.toMatchObject({
                statusCode: 403,
                message: "Tenant not found"
            });

            expect(jwtSignMock).not.toHaveBeenCalled();
        });

        it("rejects a user from a suspended tenant", async () => {
            const repository = createRepository();
            repository.findUserByEmailWithPassword.mockResolvedValue({
                _id: { toString: () => "cashier-1" },
                password: "hashed-password",
                role: ROLES.CASHIER,
                tenantId: "tenant-1"
            });
            repository.findTenantById.mockResolvedValue({
                _id: "tenant-1",
                status: TENANT_STATUS.SUSPENDED
            });
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "cashier@example.com",
                password: "secret123"
            })).rejects.toMatchObject({
                statusCode: 403,
                message: "Tenant account is suspended"
            });

            expect(jwtSignMock).not.toHaveBeenCalled();
        });

        it("throws when JWT_SECRET is not configured", async () => {
            const repository = createRepository();
            repository.findUserByEmailWithPassword.mockResolvedValue({
                _id: { toString: () => "super-admin-1" },
                password: "hashed-password",
                role: ROLES.SUPER_ADMIN
            });
            delete process.env.JWT_SECRET;
            const service = new AuthServices(repository);

            await expect(service.login({
                email: "super@example.com",
                password: "secret123"
            })).rejects.toThrow("JWT_SECRET is not configured");

            expect(jwtSignMock).not.toHaveBeenCalled();
        });
    });
});