import { Tenant } from "../models/tenantModel.js"
import { TenantServices } from "../services/tenant.services.js"

export class TenantControllers {
    constructor(tenantModel = Tenant) {
        this.tenantModel = tenantModel
    }

    getTenantId(req) {
        const tenantId = req.user?.tenantId
        return tenantId?._id ?? tenantId
    }

    getRole(req) {
        return req.user?.role
    }

    async currantTenantController(req, res, next) {
        try {
            const services = new TenantServices(
                this.getTenantId(req),
                this.getRole(req),
                this.tenantModel
            )
            const tenant = await services.currantTenantServices()
            return res.status(200).json({
                success: true,
                message: "Current tenant retrieved successfully",
                data: tenant
            })
        } catch (error) {
            return next(error)
        }
    }

    async createTenantController(req, res, next) {
        try {
            const services = new TenantServices(
                this.getTenantId(req),
                this.getRole(req),
                this.tenantModel
            )
            const tenant = await services.createTenantServices(req.body)
            return res.status(201).json({
                success: true,
                message: "Tenant created successfully",
                data: tenant
            })
        } catch (error) {
            return next(error)
        }
    }

    async getAllTenantsController(req, res, next) {
        try {
            const services = new TenantServices(
                this.getTenantId(req),
                this.getRole(req),
                this.tenantModel
            )
            const tenants = await services.getAllTenantsServices()
            return res.status(200).json({
                success: true,
                message: "Tenants retrieved successfully",
                data: tenants
            })
        } catch (error) {
            return next(error)
        }
    }

    async getTenantByIdController(req, res, next) {
        try {
            const services = new TenantServices(
                this.getTenantId(req),
                this.getRole(req),
                this.tenantModel
            )
            const tenant = await services.getTenantByIdServices(req.params.id)
            return res.status(200).json({
                success: true,
                message: "Tenant retrieved successfully",
                data: tenant
            })
        } catch (error) {
            return next(error)
        }
    }

    async updateTenantController(req, res, next) {
        try {
            const services = new TenantServices(
                this.getTenantId(req),
                this.getRole(req),
                this.tenantModel
            )
            const tenant = await services.updateTenantServices(req.params.id, req.body)
            return res.status(200).json({
                success: true,
                message: "Tenant updated successfully",
                data: tenant
            })
        } catch (error) {
            return next(error)
        }
    }

    async deleteTenantController(req, res, next) {
        try {
            const services = new TenantServices(
                this.getTenantId(req),
                this.getRole(req),
                this.tenantModel
            )
            const tenant = await services.deleteTenantServices(req.params.id)
            return res.status(200).json({
                success: true,
                message: "Tenant deleted successfully",
                data: tenant
            })
        } catch (error) {
            return next(error)
        }
    }
}
