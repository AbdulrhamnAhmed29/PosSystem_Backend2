import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ROLES, TENANT_STATUS } from "../../constants/constants.js";
import { AppError } from "../../errors/Error.js";
import { AuthRepository } from "../repositories/auth.repository.js";

export class AuthServices {
    constructor(repository) {
        this.repository = repository || new AuthRepository();
    }

    async register(payload) {
        const normalizedEmail = String(payload.email || "").trim().toLowerCase();
        const hashedPassword = await bcrypt.hash(payload.password, 10);

        try {
            return await this.repository.createUser({
                name: payload.name,
                email: normalizedEmail,
                password: hashedPassword,
                role: payload.role
            });
        } catch (error) {
            if (error.code === 11000 && error.keyPattern?.email) {
                throw new AppError(409, "A user with this email already exists");
            }
            throw error;
        }
    }

    async login(payload) {
        const normalizedEmail = String(payload.email || "").trim().toLowerCase();
        const user = await this.repository.findUserByEmailWithPassword(normalizedEmail);

        if (!user) {
            throw new AppError(401, "Invalid email or password");
        }

        const passwordMatches = await bcrypt.compare(payload.password, user.password);
        if (!passwordMatches) {
            throw new AppError(401, "Invalid email or password");
        }

        if (user.role !== ROLES.SUPER_ADMIN) {
            const tenant = await this.repository.findTenantById(user.tenantId);
            if (!tenant) {
                throw new AppError(403, "Tenant not found");
            }
            if (tenant.status === TENANT_STATUS.SUSPENDED) {
                throw new AppError(403, "Tenant account is suspended");
            }
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            {
                id: user._id.toString(),
                role: user.role,
                tenantId: user.role !== ROLES.SUPER_ADMIN ? user.tenantId : null
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return { token, user };
    }
}