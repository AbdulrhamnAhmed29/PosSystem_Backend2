import User from "../../features/users/models/userModel.js";
import { Tenant } from "../../features/tenants/models/tenantModel.js";

export class AuthRepository {
    constructor(userModel = User, tenantModel = Tenant) {
        this.userModel = userModel;
        this.tenantModel = tenantModel;
    }

    async createUser(data) {
        return this.userModel.create(data);
    }

    async findUserByEmailWithPassword(email) {
        return this.userModel.findOne({ email }).select("+password");
    }

    async findTenantById(id) {
        return this.tenantModel.findById(id);
    }
}