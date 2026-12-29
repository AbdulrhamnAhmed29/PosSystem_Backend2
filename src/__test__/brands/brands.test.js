import { jest } from "@jest/globals";
import { ROLES } from "../../constants/constants.js";
import { BrandsServices } from "../../features/brands/services/brands.services.js";

const createRepository = () => ({
    create: jest.fn(),
    getAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
    findCategoryById: jest.fn()
});

const createService = (
    role = ROLES.ADMIN,
    tenantId = "tenant-1",
    repository = createRepository()
) => ({
    service: new BrandsServices(tenantId, role, null, repository),
    repository
});

describe("BrandsServices", () => {
    it("creates a trimmed brand scoped to the current tenant", async () => {
        const { service, repository } = createService();
        const brand = { _id: "brand-1", name: "Acme", tenantId: "tenant-1" };
        repository.exists.mockResolvedValue(null);
        repository.create.mockResolvedValue(brand);

        await expect(
            service.createBrandServices({ name: "  Acme  " })
        ).resolves.toEqual(brand);
        expect(repository.exists).toHaveBeenCalledWith({
            tenantId: "tenant-1",
            name: "Acme"
        });
        expect(repository.create).toHaveBeenCalledWith({
            name: "Acme",
            tenantId: "tenant-1"
        });
    });

    it("requires any selected category to belong to the current tenant", async () => {
        const { service, repository } = createService();
        repository.findCategoryById.mockResolvedValue(null);

        await expect(
            service.createBrandServices({ name: "Acme", category: "category-1" })
        ).rejects.toMatchObject({
            statusCode: 404,
            message: "Category not found"
        });
        expect(repository.create).not.toHaveBeenCalled();
    });

    it("rejects duplicate brand names within the tenant", async () => {
        const { service, repository } = createService();
        repository.exists.mockResolvedValue({ _id: "brand-existing" });

        await expect(
            service.createBrandServices({ name: "Acme" })
        ).rejects.toMatchObject({
            statusCode: 409,
            message: "Brand already exists"
        });
        expect(repository.create).not.toHaveBeenCalled();
    });

    it("lists only brands belonging to the current tenant", async () => {
        const { service, repository } = createService();
        const brands = [{ _id: "brand-1", tenantId: "tenant-1" }];
        repository.getAll.mockResolvedValue(brands);

        await expect(service.getAllBrandsServices()).resolves.toEqual(brands);
        expect(repository.getAll).toHaveBeenCalledWith({ tenantId: "tenant-1" });
    });

    it("updates only a brand in the current tenant", async () => {
        const { service, repository } = createService();
        const brand = { _id: "brand-1", name: "New Name" };
        repository.exists.mockResolvedValue(null);
        repository.update.mockResolvedValue(brand);

        await expect(
            service.updateBrandServices("brand-1", { name: " New Name " })
        ).resolves.toEqual(brand);
        expect(repository.update).toHaveBeenCalledWith(
            { _id: "brand-1", tenantId: "tenant-1" },
            { $set: { name: "New Name" } },
            { new: true, runValidators: true }
        );
    });

    it("deletes only a brand in the current tenant", async () => {
        const { service, repository } = createService();
        const brand = { _id: "brand-1", tenantId: "tenant-1" };
        repository.delete.mockResolvedValue(brand);

        await expect(
            service.deleteBrandServices("brand-1")
        ).resolves.toEqual(brand);
        expect(repository.delete).toHaveBeenCalledWith({
            _id: "brand-1",
            tenantId: "tenant-1"
        });
    });

    it.each([ROLES.SUPER_ADMIN, ROLES.CASHIER])(
        "denies %s from managing brands",
        async (role) => {
            const { service, repository } = createService(role);

            await expect(service.getAllBrandsServices()).rejects.toMatchObject({
                statusCode: 403,
                message: "Only admins can manage brands"
            });
            expect(repository.getAll).not.toHaveBeenCalled();
        }
    );

    it("requires an admin tenant before accessing brands", async () => {
        const { service, repository } = createService(ROLES.ADMIN, null);

        await expect(service.getAllBrandsServices()).rejects.toMatchObject({
            statusCode: 400,
            message: "tenantId is required"
        });
        expect(repository.getAll).not.toHaveBeenCalled();
    });
});
