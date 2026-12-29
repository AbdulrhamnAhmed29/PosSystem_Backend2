import { jest } from "@jest/globals"

const { UserServices } = await import("../../features/users/services/user.services.js")
const { ROLES } = await import("../../constants/constants.js")

const createRepository = () => ({
    delete: jest.fn()
})

describe("deleteUserServices", () => {
    it("rejects cashiers before deleting", async () => {
        const repository = createRepository()
        const service = new UserServices("tenant-1", ROLES.CASHIER, null, repository)

        await expect(
            service.deleteUserServices("user-1")
        ).rejects.toMatchObject({
            statusCode: 403,
            message: "You don't have permission"
        })

        expect(repository.delete).not.toHaveBeenCalled()
    })

    it("allows super admins to delete by id", async () => {
        const repository = createRepository()
        const deletedUser = { _id: "user-1", name: "Jane Doe" }
        repository.delete.mockResolvedValue(deletedUser)
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        const result = await service.deleteUserServices("user-1")

        expect(repository.delete).toHaveBeenCalledWith({ _id: "user-1" })
        expect(result).toEqual(deletedUser)
    })

    it("scopes admin deletes to their tenant and cashier role", async () => {
        const repository = createRepository()
        repository.delete.mockResolvedValue({ _id: "user-1" })
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        await service.deleteUserServices("user-1")

        expect(repository.delete).toHaveBeenCalledWith({
            _id: "user-1",
            tenantId: "tenant-1",
            role: ROLES.CASHIER
        })
    })

    it("requires an admin actor tenant", async () => {
        const repository = createRepository()
        const service = new UserServices(null, ROLES.ADMIN, null, repository)

        await expect(
            service.deleteUserServices("user-1")
        ).rejects.toMatchObject({
            statusCode: 400,
            message: "tenantId is required"
        })

        expect(repository.delete).not.toHaveBeenCalled()
    })

    it("returns 404 when the scoped user is not found", async () => {
        const repository = createRepository()
        repository.delete.mockResolvedValue(null)
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        await expect(
            service.deleteUserServices("missing-user")
        ).rejects.toMatchObject({
            statusCode: 404,
            message: "User not found"
        })
    })
})
