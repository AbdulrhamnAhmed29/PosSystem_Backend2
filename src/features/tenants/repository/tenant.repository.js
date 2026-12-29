export class TenantRepository {
    constructor(tenant) {
        this.tenant = tenant
    }

    async create(payload) {
        return this.tenant.create(payload)
    }

    async findById(id) {
        return this.tenant.findById(id)
    }

    async getAll(filter = {}) {
        return this.tenant.find(filter)
    }

    async update(filter, updates, options = {}) {
        if (typeof filter === "string") {
            return this.tenant.findByIdAndUpdate(filter, updates, options)
        }
        return this.tenant.findOneAndUpdate(filter, updates, options)
    }

    async delete(filter) {
        if (typeof filter === "string") {
            return this.tenant.findByIdAndDelete(filter)
        }
        return this.tenant.findOneAndDelete(filter)
    }

    async exists(filter) {
        return this.tenant.exists(filter)
    }

}