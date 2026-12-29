import { jest } from "@jest/globals"
import { TenantServices } from "../../features/tenants/services/tenant.services.js"
import { ROLES } from "../../constants/constants.js"

const createRepository = () => ({
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getAll: jest.fn(),
    findById: jest.fn()
})

const createService = (role = ROLES.SUPER_ADMIN, tenantId = null, repository = createRepository()) => ({
    service: new TenantServices(tenantId, role, null, repository),
    repository
})

describe("TenantServices", () => {
    describe("createTenantServices", () => {
        it("creates a tenant for a super admin", async () => {
            const { service, repository } = createService()
            const payload = { name: "Shop One", address: "Main Street", phone: "123456" }
            const tenant = { _id: "tenant-1", ...payload }
            repository.create.mockResolvedValue(tenant)
            await expect(service.createTenantServices(payload)).resolves.toEqual(tenant)
            expect(repository.create).toHaveBeenCalledWith(payload)
        })
        it.each([ROLES.ADMIN, ROLES.CASHIER])("denies %s from creating tenants", async (role) => {
            const { service, repository } = createService(role)
            await expect(
                service.createTenantServices({ name: "Shop One" })
            ).rejects.toMatchObject({
                statusCode: 403,
                message: "Only super admins can manage tenants"
            })
            expect(repository.create).not.toHaveBeenCalled()
        })
    })

    describe("updateTenantServices", () => {
        it("updates a tenant with the expected options", async () => {
            const { service, repository } = createService()
            const payload = { name: "Updated Shop" }
            const tenant = { _id: "tenant-1", ...payload }
            repository.update.mockResolvedValue(tenant)

            await expect(service.updateTenantServices("tenant-1", payload)).resolves.toEqual(tenant)
            expect(repository.update).toHaveBeenCalledWith(
                "tenant-1",
                { $set: payload },
                { new: true, runValidators: true }
            )
        })

        it("rejects an empty update", async () => {
            const { service, repository } = createService()

            await expect(
                service.updateTenantServices("tenant-1", {})
            ).rejects.toMatchObject({
                statusCode: 400,
                message: "No tenant fields provided for update"
            })
            expect(repository.update).not.toHaveBeenCalled()
        })

        it("returns 404 if the tenant to update does not exist", async () => {
            const { service, repository } = createService()
            repository.update.mockResolvedValue(null)

            await expect(
                service.updateTenantServices("missing-tenant", { name: "Updated Shop" })
            ).rejects.toMatchObject({
                statusCode: 404,
                message: "Tenant not found"
            })
        })
    })

    describe("deleteTenantServices", () => {
        it("deletes and returns a tenant", async () => {
            const { service, repository } = createService()
            const tenant = { _id: "tenant-1", name: "Shop One" }
            repository.delete.mockResolvedValue(tenant)

            await expect(service.deleteTenantServices("tenant-1")).resolves.toEqual(tenant)
            expect(repository.delete).toHaveBeenCalledWith("tenant-1")
        })

        it("returns 404 if the tenant to delete does not exist", async () => {
            const { service, repository } = createService()
            repository.delete.mockResolvedValue(null)

            await expect(
                service.deleteTenantServices("missing-tenant")
            ).rejects.toMatchObject({
                statusCode: 404,
                message: "Tenant not found"
            })
        })
    })

    describe("getAllTenantsServices", () => {
        it("returns all tenants", async () => {
            const { service, repository } = createService()
            const tenants = [{ _id: "tenant-1" }, { _id: "tenant-2" }]
            repository.getAll.mockResolvedValue(tenants)

            await expect(service.getAllTenantsServices()).resolves.toEqual(tenants)
            expect(repository.getAll).toHaveBeenCalledWith()
        })
    })

    describe("getTenantByIdServices", () => {
        it("returns a tenant by id", async () => {
            const { service, repository } = createService()
            const tenant = { _id: "tenant-1", name: "Shop One" }
            repository.findById.mockResolvedValue(tenant)

            await expect(service.getTenantByIdServices("tenant-1")).resolves.toEqual(tenant)
            expect(repository.findById).toHaveBeenCalledWith("tenant-1")
        })

        it("returns 404 when the tenant does not exist", async () => {
            const { service, repository } = createService()
            repository.findById.mockResolvedValue(null)

            await expect(
                service.getTenantByIdServices("missing-tenant")
            ).rejects.toMatchObject({
                statusCode: 404,
                message: "Tenant not found"
            })
        })
    })

    describe("currantTenantServices", () => {
        it("returns the actor's current tenant", async () => {
            const { service, repository } = createService(ROLES.ADMIN, "tenant-1")
            const tenant = { _id: "tenant-1", name: "Shop One" }
            repository.findById.mockResolvedValue(tenant)

            await expect(service.currantTenantServices()).resolves.toEqual(tenant)
            expect(repository.findById).toHaveBeenCalledWith("tenant-1")
        })

        it("requires the actor to have a tenant id", async () => {
            const { service, repository } = createService(ROLES.ADMIN)

            await expect(service.currantTenantServices()).rejects.toMatchObject({
                statusCode: 400,
                message: "tenantId is required"
            })
            expect(repository.findById).not.toHaveBeenCalled()
        })

        it("returns 404 if the actor's tenant does not exist", async () => {
            const { service, repository } = createService(ROLES.ADMIN, "missing-tenant")
            repository.findById.mockResolvedValue(null)

            await expect(service.currantTenantServices()).rejects.toMatchObject({
                statusCode: 404,
                message: "Tenant not found"
            })
        })
    })
})