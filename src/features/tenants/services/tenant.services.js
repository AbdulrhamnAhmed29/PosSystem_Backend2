import { ROLES } from "../../../constants/constants.js"
import { AppError } from "../../../errors/Error.js"
import { TenantRepository } from "../repository/tenant.repository.js"

export class TenantServices {
    constructor(actorTenant, actorRole, tenant, repository) {
        this.actorTenant = actorTenant
        this.actorRole = actorRole
        this.repository = repository || new TenantRepository(tenant)
    }

    requireSuperAdmin() {
        if (this.actorRole !== ROLES.SUPER_ADMIN) {
            throw new AppError(403, "Only super admins can manage tenants")
        }
    }

    //  CREATE TENANT SERVICES
    async createTenantServices(payload) {
        this.requireSuperAdmin()
        return this.repository.create(payload)
    }
    //  UPDATE TENANT SERVICES
    async updateTenantServices(id, payload) {
        this.requireSuperAdmin()
        if (!Object.keys(payload).length) {
            throw new AppError(400, "No tenant fields provided for update")
        }
        const tenant = await this.repository.update(
            id,
            { $set: payload },
            { new: true, runValidators: true }
        )
        if (!tenant) {
            throw new AppError(404, "Tenant not found")
        }
        return tenant
    }
    //  DELETE TENANT SERVICES
    async deleteTenantServices(id) {
        this.requireSuperAdmin()

        const tenant = await this.repository.delete(id)
        if (!tenant) {
            throw new AppError(404, "Tenant not found")
        }
        return tenant
    }
    //  GET ALL TENANT SERVICES
    async getAllTenantsServices() {
        this.requireSuperAdmin()
        return this.repository.getAll()
    }
    //  GET TENANT BY ID SERVICES
    async getTenantByIdServices(id) {
        this.requireSuperAdmin()

        const tenant = await this.repository.findById(id)
        if (!tenant) {
            throw new AppError(404, "Tenant not found")
        }
        return tenant
    }

    async currantTenantServices() {
        if (!this.actorTenant) {
            throw new AppError(400, "tenantId is required")
        }
        const tenant = await this.repository.findById(this.actorTenant)
        if (!tenant) {
            throw new AppError(404, "Tenant not found")
        }
        return tenant
    }
}