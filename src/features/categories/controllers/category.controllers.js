import { Category } from "../models/category.model.js"
import { CategoryServices } from "../services/category.services.js"

export class CategoryControllers {
    constructor(categoryModel = Category) {
        this.categoryModel = categoryModel
    }

    getTenantId(req) {
        const tenantId = req.user?.tenantId
        return tenantId?._id ?? tenantId
    }

    getRole(req) {
        return req.user?.role
    }

    createCategoryController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const category = await services.createCategoryServices(req.body)
            return res.status(201).json({
                success: true,
                message: "Category created successfully",
                data: category
            })
        })
    }

    getAllCategoriesController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const categories = await services.getAllCategoriesServices()
            return res.status(200).json({
                success: true,
                message: "Categories retrieved successfully",
                data: categories
            })
        })
    }

    getCategoryByIdController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const category = await services.getCategoryByIdServices(req.params.id)
            return res.status(200).json({
                success: true,
                message: "Category retrieved successfully",
                data: category
            })
        })
    }

    updateCategoryController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const category = await services.updateCategoryServices(req.params.id, req.body)
            return res.status(200).json({
                success: true,
                message: "Category updated successfully",
                data: category
            })
        })
    }

    deleteCategoryController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const category = await services.deleteCategoryServices(req.params.id)
            return res.status(200).json({
                success: true,
                message: "Category deleted successfully",
                data: category
            })
        })
    }

    async handle(req, res, next, action) {
        try {
            const services = new CategoryServices(
                this.getTenantId(req),
                this.getRole(req),
                this.categoryModel
            )
            return await action(services)
        } catch (error) {
            return next(error)
        }
    }
}
