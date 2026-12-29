import { ROLES } from "../../../constants/constants.js";
import { AppError } from "../../../errors/Error.js";
import bcrypt from "bcrypt";
import { UserRepository } from "../repository/userRepositories.js";

export class UserServices {
    constructor(tenantId, role, User, repository) {
        this.tenantId = tenantId
        this.role = role
        this.user = User
        this.repository = repository || new UserRepository(User)
    }

    // ADD USER LOGIC
    async createUserServices(payload) {
        // IF USER IS EXIST
        const normalizedEmail = payload.email.trim().toLowerCase();
        const actorRole = this.role;
        const actorTenant = this.tenantId;

        let targetTenant;
        let targetRole;


        // PERMISSIONS VALIDATORS
        //1- super admin 
        if (actorRole === ROLES.SUPER_ADMIN) {
            if (!payload.tenantId) {
                throw new AppError(400, "tenantId is required");
            }
            const existTenant = await this.repository.findTenantById(payload.tenantId)
            if (!existTenant) {
                throw new AppError(400, "Not Found This Tenant");
            }
            targetTenant = payload.tenantId
            targetRole = payload.role
        }
        //2- admin
        else if (actorRole === ROLES.ADMIN) {
            if (!actorTenant) {
                throw new AppError(400, "tenantId is required");
            }
            targetTenant = actorTenant
            targetRole = ROLES.CASHIER
            if (payload.role != ROLES.CASHIER && payload.role != undefined) {
                throw new AppError(403, "Admin can only create cashier accounts");
            }
        }

        // EXIST USER
        const exist = await this.repository.exists({ email: normalizedEmail })
        if (exist) {
            throw new AppError(409, "Email Already Exists")
        }


        const passwordHash = await bcrypt.hash(payload.password, 10)
        const user = await this.repository.create({
            name: payload.name,
            email: normalizedEmail,
            password: passwordHash,
            tenantId: targetTenant,
            role: targetRole
        })
        return user
    }

    // UPDATE USER 
    async updateUserServices(id, payload) {
        const actorTenant = this.tenantId
        const isSuperAdmin = this.role === ROLES.SUPER_ADMIN;
        const isAdmin = this.role === ROLES.ADMIN;

        if (!isSuperAdmin && !isAdmin) {
            throw new AppError(403, "You do not have permission to update users");
        }

        const filter = { _id: id };
        if (isAdmin) {

            if (!actorTenant) {
                throw new AppError(400, "tenantId is required");
            }
            filter.tenantId = actorTenant;
            filter.role = ROLES.CASHIER;
        }

        const updates = {};

        if (payload.name !== undefined) {
            updates.name = payload.name;
        }

        if (payload.email !== undefined) {
            updates.email = payload.email.trim().toLowerCase();
            const existingUser = await this.repository.exists({
                email: updates.email,
                _id: { $ne: id },
                tenantId: actorTenant
            });
            if (existingUser) {
                throw new AppError(409, "Email Already Exists");
            }
        }

        if (payload.password !== undefined) {
            updates.password = await bcrypt.hash(payload.password, 10);
        }


        if (isSuperAdmin) {
            if (payload.role !== undefined) {
                if (!Object.values(ROLES).includes(payload.role)) {
                    throw new AppError(400, "Invalid role");
                }
                updates.role = payload.role;
            }

            if (payload.tenantId !== undefined) {
                updates.tenantId = payload.tenantId;
            }
        } else {
            if (payload.role !== undefined && payload.role !== ROLES.CASHIER) {
                throw new AppError(403, "Admin can only update cashier accounts");
            }

            if (
                payload.tenantId !== undefined &&
                String(payload.tenantId) !== String(actorTenant)
            ) {
                throw new AppError(403, "Admin cannot change a user's tenant");
            }
            updates.role = ROLES.CASHIER
        }

        if (Object.keys(updates).length === 0) {
            throw new AppError(400, "No user fields provided for update");
        }

        const user = await this.repository.update(
            filter,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!user) {
            throw new AppError(404, "User not found");
        }

        return user;
    }
    // GET All USERS
    async getALLUsersServices() {
        return this.repository.getAll(this.getUserScopeFilter());
    }

    // GET USER BY ID
    async getUserByIdServices(id) {
        const user = await this.repository.getById(this.getUserScopeFilter(id));
        if (!user) {
            throw new AppError(404, "User not found");
        }
        return user;
    }

    // DELETE USER 
    async deleteUserServices(id) {
        const isCashier = this.role === ROLES.CASHIER
        if (isCashier) {
            throw new AppError(403, "You don't have permission");
        }
        const user = await this.repository.delete(this.getUserScopeFilter(id));
        if (!user) {
            throw new AppError(404, "User not found");
        }
        return user;
    }
    // CURRANT USER 
    async getCurrantUserServices(id) {
        if (!id) {
            throw new AppError(401, "Authenticated user is required");
        }

        const user = await this.repository.findById(id);
        if (!user) {
            throw new AppError(404, "User not found");
        }
        return user;
    }

    getUserScopeFilter(id) {
        const filter = id === undefined ? {} : { _id: id };

        if (this.role === ROLES.SUPER_ADMIN) {
            return filter;
        }

        if (this.role !== ROLES.ADMIN) {
            throw new AppError(403, "You do not have permission to access users");
        }

        if (!this.tenantId) {
            throw new AppError(400, "tenantId is required");
        }

        filter.tenantId = this.tenantId;
        filter.role = ROLES.CASHIER;
        return filter;
    }

}