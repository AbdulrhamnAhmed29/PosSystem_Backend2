import { ROLES } from "../../../constants/constants.js";
import { AppError } from "../../../errors/Error.js";
import { BrandRepository } from "../repositories/brand.repositories.js";
import { Brand } from "../models/brand.model.js";

export class BrandsServices {
    constructor(tenantId, role, brandModel = Brand, repository) {
        this.tenantId = tenantId;
        this.role = role;
        this.repository = repository || new BrandRepository(brandModel);
    }

    requireAdmin() {
        if (this.role !== ROLES.ADMIN) {
            throw new AppError(403, "Only admins can manage brands");
        }
        if (!this.tenantId) {
            throw new AppError(400, "tenantId is required");
        }
    }

    async validateCategory(categoryId) {
        if (!categoryId) {
            return;
        }
        const category = await this.repository.findCategoryById(categoryId, this.tenantId);
        if (!category) {
            throw new AppError(404, "Category not found");
        }
    }

    async createBrandServices(payload) {
        this.requireAdmin();
        await this.validateCategory(payload.category);

        const name = payload.name.trim();
        if (await this.repository.exists({ tenantId: this.tenantId, name })) {
            throw new AppError(409, "Brand already exists");
        }

        return this.repository.create({
            ...payload,
            name,
            tenantId: this.tenantId
        });
    }

    async getAllBrandsServices() {
        this.requireAdmin();
        return this.repository.getAll({ tenantId: this.tenantId });
    }

    async getBrandByIdServices(id) {
        this.requireAdmin();
        const brand = await this.repository.findById({
            _id: id,
            tenantId: this.tenantId
        });
        if (!brand) {
            throw new AppError(404, "Brand not found");
        }
        return brand;
    }

    async updateBrandServices(id, payload) {
        this.requireAdmin();
        if (!Object.keys(payload).length) {
            throw new AppError(400, "No brand fields provided for update");
        }

        const updates = { ...payload };
        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
            if (await this.repository.exists({
                tenantId: this.tenantId,
                name: updates.name,
                _id: { $ne: id }
            })) {
                throw new AppError(409, "Brand already exists");
            }
        }
        if (updates.category !== undefined) {
            await this.validateCategory(updates.category);
        }

        const brand = await this.repository.update(
            { _id: id, tenantId: this.tenantId },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!brand) {
            throw new AppError(404, "Brand not found");
        }
        return brand;
    }

    async deleteBrandServices(id) {
        this.requireAdmin();
        const brand = await this.repository.delete({
            _id: id,
            tenantId: this.tenantId
        });
        if (!brand) {
            throw new AppError(404, "Brand not found");
        }
        return brand;
    }
}