import { Tenant } from "../../tenants/models/tenantModel.js";

export class UserRepository {
    constructor(User) {
        this.user = User;
    }

    async create(data) {
        return this.user.create(data);
    }

    async delete(filter) {
        if (typeof filter === "string" && this.user.findByIdAndDelete) {
            return this.user.findByIdAndDelete(filter);
        }
        return this.user.findOneAndDelete(filter);
    }

    async update(filter, updates, options = {}) {
        if (typeof filter === "string" && this.user.findByIdAndUpdate) {
            return this.user.findByIdAndUpdate(filter, updates, options);
        }
        return this.user.findOneAndUpdate(filter, updates, options);
    }

    async getById(filter) {
        if (typeof filter === "string" && this.user.findById) {
            return this.user.findById(filter);
        }
        return this.user.findOne(filter);
    }

    async getAll(filter = {}) {
        return this.user.find(filter);
    }

    async exists(filter) {
        return this.user.exists(filter);
    }

    async findById(id) {
        return this.user.findById(id);
    }

    async findTenantById(id) {
        return Tenant.findById(id);
    }
}