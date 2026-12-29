import { ROLES } from "../../../constants/constants.js"
import { AppError } from "../../../errors/Error.js"
import { CategoryRepository } from "../repository/category.repository.js"

const createSlug = (name) => name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")

export class CategoryServices {
    constructor(tenantId, role, category, repository) {
        this.tenantId = tenantId
        this.role = role
        this.repository = repository || new CategoryRepository(category)
    }

    requireAdmin() {
        if (this.role !== ROLES.ADMIN) {
            throw new AppError(403, "Only admins can manage categories")
        }
        if (!this.tenantId) {
            throw new AppError(400, "tenantId is required")
        }
    }

    async createCategoryServices(payload) {
        this.requireAdmin()
        const slug = createSlug(payload.name)
        if (!slug) {
            throw new AppError(400, "Category name must contain letters or numbers")
        }
        if (await this.repository.exists({ tenantId: this.tenantId, slug })) {
            throw new AppError(409, "Category slug already exists")
        }

        return this.repository.create({
            ...payload,
            tenantId: this.tenantId,
            slug
        })
    }

    async getAllCategoriesServices() {
        this.requireAdmin()
        return this.repository.getAll({ tenantId: this.tenantId })
    }

    async getCategoryByIdServices(id) {
        this.requireAdmin()
        const category = await this.repository.findById({
            _id: id,
            tenantId: this.tenantId
        })
        if (!category) {
            throw new AppError(404, "Category not found")
        }
        return category
    }

    async updateCategoryServices(id, payload) {
        this.requireAdmin()
        if (!Object.keys(payload).length) {
            throw new AppError(400, "No category fields provided for update")
        }

        const updates = { ...payload }
        if (payload.name !== undefined) {
            updates.slug = createSlug(payload.name)
            if (!updates.slug) {
                throw new AppError(400, "Category name must contain letters or numbers")
            }
            if (await this.repository.exists({
                tenantId: this.tenantId,
                slug: updates.slug,
                _id: { $ne: id }
            })) {
                throw new AppError(409, "Category slug already exists")
            }
        }

        const category = await this.repository.update(
            { _id: id, tenantId: this.tenantId },
            { $set: updates },
            { new: true, runValidators: true }
        )
        if (!category) {
            throw new AppError(404, "Category not found")
        }
        return category
    }

    async deleteCategoryServices(id) {
        this.requireAdmin()
        const category = await this.repository.delete({
            _id: id,
            tenantId: this.tenantId
        })
        if (!category) {
            throw new AppError(404, "Category not found")
        }
        return category
    }
}
