import { Brand } from "../models/brand.model.js";
import { BrandsServices } from "../services/brands.services.js";

export class BrandsControllers {
    constructor(brandModel = Brand) {
        this.brandModel = brandModel;
    }

    getTenantId(req) {
        const tenantId = req.user?.tenantId;
        return tenantId?._id ?? tenantId;
    }

    getRole(req) {
        return req.user?.role;
    }

    createBrandController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const brand = await services.createBrandServices(req.body);
            return res.status(201).json({
                success: true,
                message: "Brand created successfully",
                data: brand
            });
        });
    }

    getAllBrandsController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const brands = await services.getAllBrandsServices();
            return res.status(200).json({
                success: true,
                message: "Brands retrieved successfully",
                data: brands
            });
        });
    }

    getBrandByIdController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const brand = await services.getBrandByIdServices(req.params.id);
            return res.status(200).json({
                success: true,
                message: "Brand retrieved successfully",
                data: brand
            });
        });
    }

    updateBrandController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const brand = await services.updateBrandServices(req.params.id, req.body);
            return res.status(200).json({
                success: true,
                message: "Brand updated successfully",
                data: brand
            });
        });
    }

    deleteBrandController(req, res, next) {
        return this.handle(req, res, next, async (services) => {
            const brand = await services.deleteBrandServices(req.params.id);
            return res.status(200).json({
                success: true,
                message: "Brand deleted successfully",
                data: brand
            });
        });
    }

    async handle(req, res, next, action) {
        try {
            const services = new BrandsServices(
                this.getTenantId(req),
                this.getRole(req),
                this.brandModel
            );
            return await action(services);
        } catch (error) {
            return next(error);
        }
    }
}
