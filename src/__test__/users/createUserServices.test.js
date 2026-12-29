import { jest } from "@jest/globals"

const bcryptHashMock = jest.fn()

jest.unstable_mockModule("bcrypt", () => ({
    default: {
        hash: bcryptHashMock
    }
}))

const { UserServices } = await import("../../features/users/services/user.services.js")
const { ROLES } = await import("../../constants/constants.js")

const createRepository = () => ({
    findTenantById: jest.fn(),
    exists: jest.fn(),
    create: jest.fn()
})

const payload = (overrides = {}) => ({
    name: "Jane Doe",
    email: "  Jane.Doe@Example.COM ",
    password: "secret123",
    ...overrides
})

describe("createUserServices", () => {
    beforeEach(() => {
        jest.clearAllMocks()
        bcryptHashMock.mockResolvedValue("hashed-password")
    })

    describe("as super admin", () => {
        it("requires a tenantId", async () => {
            const repository = createRepository()
            const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)
            await expect(
                service.createUserServices(payload({ tenantId: undefined, role: ROLES.CASHIER }))
            ).rejects.toMatchObject({
                statusCode: 400,
                message: "tenantId is required"
            })

            expect(repository.findTenantById).not.toHaveBeenCalled()
        })

        it("rejects a tenant that does not exist", async () => {
            const repository = createRepository()
            repository.findTenantById.mockResolvedValue(null)
            const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

            await expect(
                service.createUserServices(payload({ tenantId: "missing-tenant", role: ROLES.CASHIER }))
            ).rejects.toMatchObject({
                statusCode: 400,
                message: "Not Found This Tenant"
            })

            expect(repository.findTenantById).toHaveBeenCalledWith("missing-tenant")
            expect(repository.exists).not.toHaveBeenCalled()
        })

        it("creates a normalized user in the requested tenant and role", async () => {
            const repository = createRepository()
            repository.findTenantById.mockResolvedValue({ _id: "tenant-1" })
            repository.exists.mockResolvedValue(false)
            repository.create.mockResolvedValue({ _id: "user-1" })
            const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

            const created = await service.createUserServices(payload({
                tenantId: "tenant-1",
                role: ROLES.ADMIN
            }))

            expect(repository.exists).toHaveBeenCalledWith({
                email: "jane.doe@example.com"
            })
            expect(bcryptHashMock).toHaveBeenCalledWith("secret123", 10)
            expect(repository.create).toHaveBeenCalledWith({
                name: "Jane Doe",
                email: "jane.doe@example.com",
                password: "hashed-password",
                tenantId: "tenant-1",
                role: ROLES.ADMIN
            })
            expect(created).toEqual({ _id: "user-1" })
        })
    })

    describe("as admin", () => {
        it("requires an actor tenant", async () => {
            const repository = createRepository()
            const service = new UserServices(null, ROLES.ADMIN, null, repository)

            await expect(
                service.createUserServices(payload({ role: ROLES.CASHIER }))
            ).rejects.toMatchObject({
                statusCode: 400,
                message: "tenantId is required"
            })
        })

        it("can only create cashier accounts", async () => {
            const repository = createRepository()
            const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

            await expect(
                service.createUserServices(payload({ role: ROLES.SUPER_ADMIN}))
            ).rejects.toMatchObject({
                statusCode: 403,
                message: "Admin can only create cashier accounts"
            })

            expect(repository.exists).not.toHaveBeenCalled()
        })

        it("creates a cashier in the admin tenant", async () => {
            const repository = createRepository()
            repository.exists.mockResolvedValue(false)
            repository.create.mockResolvedValue({ _id: "cashier-1" })
            const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

            const created = await service.createUserServices(payload({ role: ROLES.CASHIER }))

            expect(repository.create).toHaveBeenCalledWith({
                name: "Jane Doe",
                email: "jane.doe@example.com",
                password: "hashed-password",
                tenantId: "tenant-1",
                role: ROLES.CASHIER
            })
            expect(created).toEqual({ _id: "cashier-1" })
        })
    })

    it("rejects an existing email", async () => {
        const repository = createRepository()
        repository.findTenantById.mockResolvedValue({ _id: "tenant-1" })
        repository.exists.mockResolvedValue(true)
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        await expect(
            service.createUserServices(payload({ tenantId: "tenant-1", role: ROLES.CASHIER }))
        ).rejects.toMatchObject({
            statusCode: 409,
            message: "Email Already Exists"
        })

        expect(bcryptHashMock).not.toHaveBeenCalled()
        expect(repository.create).not.toHaveBeenCalled()
    })
})