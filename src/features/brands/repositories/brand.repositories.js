import { Category } from "../../categories/models/category.model.js";
import { Brand } from "../models/brand.model.js";

export class BrandRepository {
    constructor(brandModel = Brand, categoryModel = Category) {
        this.brand = brandModel;
        this.category = categoryModel;
    }

    async create(payload) {
        return this.brand.create(payload);
    }

    async getAll(filter) {
        return this.brand.find(filter);
    }

    async findById(filter) {
        return this.brand.findOne(filter);
    }

    async update(filter, updates, options = {}) {
        return this.brand.findOneAndUpdate(filter, updates, options);
    }

    async delete(filter) {
        return this.brand.findOneAndDelete(filter);
    }

    async exists(filter) {
        return this.brand.exists(filter);
    }

    async findCategoryById(id, tenantId) {
        return this.category.findOne({ _id: id, tenantId });
    }
}