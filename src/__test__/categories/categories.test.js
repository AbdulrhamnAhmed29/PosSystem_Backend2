import { jest } from "@jest/globals"
import { CategoryServices } from "../../features/categories/services/category.services.js"
import { ROLES } from "../../constants/constants.js"

const createRepository = () => ({
    create: jest.fn(),
    getAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn()
})

const createService = (
    role = ROLES.ADMIN,
    tenantId = "tenant-1",
    repository = createRepository()
) => ({
    service: new CategoryServices(tenantId, role, null, repository),
    repository
})

describe("CategoryServices", () => {
    it("creates a category with a normalized slug and the actor's tenant", async () => {
        const { service, repository } = createService()
        const category = { _id: "category-1", tenantId: "tenant-1", name: "Hot Drinks", slug: "hot-drinks" }
        repository.exists.mockResolvedValue(null)
        repository.create.mockResolvedValue(category)

        await expect(
            service.createCategoryServices({ name: "Hot Drinks" })
        ).resolves.toEqual(category)
        expect(repository.exists).toHaveBeenCalledWith({
            tenantId: "tenant-1",
            slug: "hot-drinks"
        })
        expect(repository.create).toHaveBeenCalledWith({
            name: "Hot Drinks",
            tenantId: "tenant-1",
            slug: "hot-drinks"
        })
    })

    it("rejects a duplicate category slug within the tenant", async () => {
        const { service, repository } = createService()
        repository.exists.mockResolvedValue({ _id: "existing-category" })

        await expect(
            service.createCategoryServices({ name: "Hot Drinks" })
        ).rejects.toMatchObject({
            statusCode: 409,
            message: "Category slug already exists"
        })
        expect(repository.create).not.toHaveBeenCalled()
    })

    it("returns categories scoped to the current tenant", async () => {
        const { service, repository } = createService()
        const categories = [{ _id: "category-1", tenantId: "tenant-1" }]
        repository.getAll.mockResolvedValue(categories)

        await expect(service.getAllCategoriesServices()).resolves.toEqual(categories)
        expect(repository.getAll).toHaveBeenCalledWith({ tenantId: "tenant-1" })
    })

    it("finds one category only within the actor's tenant", async () => {
        const { service, repository } = createService()
        const category = { _id: "category-1", tenantId: "tenant-1" }
        repository.findById.mockResolvedValue(category)

        await expect(
            service.getCategoryByIdServices("category-1")
        ).resolves.toEqual(category)
        expect(repository.findById).toHaveBeenCalledWith({
            _id: "category-1",
            tenantId: "tenant-1"
        })
    })

    it("returns 404 when a category is outside the tenant or missing", async () => {
        const { service, repository } = createService()
        repository.findById.mockResolvedValue(null)

        await expect(
            service.getCategoryByIdServices("category-1")
        ).rejects.toMatchObject({
            statusCode: 404,
            message: "Category not found"
        })
    })

    it("updates only a category in the actor's tenant and refreshes its slug", async () => {
        const { service, repository } = createService()
        const category = { _id: "category-1", name: "Cold Drinks", slug: "cold-drinks" }
        repository.exists.mockResolvedValue(null)
        repository.update.mockResolvedValue(category)

        await expect(
            service.updateCategoryServices("category-1", { name: "Cold Drinks" })
        ).resolves.toEqual(category)
        expect(repository.update).toHaveBeenCalledWith(
            { _id: "category-1", tenantId: "tenant-1" },
            { $set: { name: "Cold Drinks", slug: "cold-drinks" } },
            { new: true, runValidators: true }
        )
    })

    it("rejects empty updates and missing categories", async () => {
        const { service, repository } = createService()

        await expect(
            service.updateCategoryServices("category-1", {})
        ).rejects.toMatchObject({
            statusCode: 400,
            message: "No category fields provided for update"
        })
        expect(repository.update).not.toHaveBeenCalled()

        repository.update.mockResolvedValue(null)
        await expect(
            service.updateCategoryServices("category-1", { name: "Changed" })
        ).rejects.toMatchObject({
            statusCode: 404,
            message: "Category not found"
        })
    })

    it("deletes only a category in the actor's tenant", async () => {
        const { service, repository } = createService()
        const category = { _id: "category-1", tenantId: "tenant-1" }
        repository.delete.mockResolvedValue(category)

        await expect(
            service.deleteCategoryServices("category-1")
        ).resolves.toEqual(category)
        expect(repository.delete).toHaveBeenCalledWith({
            _id: "category-1",
            tenantId: "tenant-1"
        })
    })

    it("returns 404 when the category to delete is missing", async () => {
        const { service, repository } = createService()
        repository.delete.mockResolvedValue(null)

        await expect(
            service.deleteCategoryServices("category-1")
        ).rejects.toMatchObject({
            statusCode: 404,
            message: "Category not found"
        })
    })

    it.each([ROLES.SUPER_ADMIN, ROLES.CASHIER])(
        "denies %s from category CRUD",
        async (role) => {
            const { service, repository } = createService(role)

            await expect(
                service.getAllCategoriesServices()
            ).rejects.toMatchObject({
                statusCode: 403,
                message: "Only admins can manage categories"
            })
            expect(repository.getAll).not.toHaveBeenCalled()
        }
    )

    it("requires an admin tenant before accessing categories", async () => {
        const { service, repository } = createService(ROLES.ADMIN, null)

        await expect(
            service.getAllCategoriesServices()
        ).rejects.toMatchObject({
            statusCode: 400,
            message: "tenantId is required"
        })
        expect(repository.getAll).not.toHaveBeenCalled()
    })
})