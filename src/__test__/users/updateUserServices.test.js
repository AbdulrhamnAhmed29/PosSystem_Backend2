import { jest } from "@jest/globals"

const bcryptHashMock = jest.fn()

jest.unstable_mockModule("bcrypt", () => ({
    default: {
        hash: bcryptHashMock
    }
}))

const { UserServices } = await import("../../features/users/services/user.services.js")
const { ROLES } = await import("../../constants/constants.js")

const updateUserServices = () => ({
    exists: jest.fn(),
    update: jest.fn()
})

describe("updateUserServices", () => {
    beforeEach(() => {
        jest.clearAllMocks()
        bcryptHashMock.mockResolvedValue("hashed-password")
    })

    it("rejects users who are not super admins or admins", async () => {
        const repository = updateUserServices()
        const service = new UserServices("tenant-1", ROLES.CASHIER, null, repository)

        await expect(
            service.updateUserServices("user-1", { name: "Updated" })
        ).rejects.toMatchObject({
            statusCode: 403,
            message: "You do not have permission to update users"
        })

        expect(repository.update).not.toHaveBeenCalled()
    })

    it("requires an admin actor tenant", async () => {
        const repository = updateUserServices()
        const service = new UserServices(null, ROLES.ADMIN, null, repository)

        await expect(
            service.updateUserServices("user-1", { name: "Updated" })
        ).rejects.toMatchObject({
            statusCode: 400,
            message: "tenantId is required"
        })
    })

    it("limits admins to users in their tenant and with the cashier role", async () => {
        const repository = updateUserServices()
        repository.update.mockResolvedValue({ _id: "user-1", name: "Updated" })
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        const updated = await service.updateUserServices("user-1", { name: "Updated" })

        expect(repository.update).toHaveBeenCalledWith(
            { _id: "user-1", tenantId: "tenant-1", role: ROLES.CASHIER },
            { $set: { name: "Updated" , role:ROLES.CASHIER } },
            { new: true, runValidators: true }
        )
        expect(updated).toEqual({ _id: "user-1", name: "Updated" })
    })

    it("normalizes email and checks for duplicates excluding the current user", async () => {
        const repository = updateUserServices()
        repository.exists.mockResolvedValue(false)
        repository.update.mockResolvedValue({ _id: "user-1" })
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        await service.updateUserServices("user-1", {
            email: "  UPDATED@Example.COM "
        })

        expect(repository.exists).toHaveBeenCalledWith({
            email: "updated@example.com",
            _id: { $ne: "user-1" },
            tenantId: "tenant-1"
        })
        expect(repository.update).toHaveBeenCalledWith(
            { _id: "user-1", tenantId: "tenant-1", role: ROLES.CASHIER },
            { $set: { email: "updated@example.com" , role:ROLES.CASHIER } },
            { new: true, runValidators: true }
        )
    })

    it("rejects a duplicate email", async () => {
        const repository = updateUserServices()
        repository.exists.mockResolvedValue(true)
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        await expect(
            service.updateUserServices("user-1", { email: "duplicate@example.com" })
        ).rejects.toMatchObject({
            statusCode: 409,
            message: "Email Already Exists"
        })

        expect(bcryptHashMock).not.toHaveBeenCalled()
        expect(repository.update).not.toHaveBeenCalled()
    })

    it("hashes a provided password", async () => {
        const repository = updateUserServices()
        repository.update.mockResolvedValue({ _id: "user-1" })
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        await service.updateUserServices("user-1", { password: "new-secret" })

        expect(bcryptHashMock).toHaveBeenCalledWith("new-secret", 10)
        expect(repository.update).toHaveBeenCalledWith(
            { _id: "user-1" },
            { $set: { password: "hashed-password" } },
            { new: true, runValidators: true }
        )
    })

    it("rejects invalid roles for super admins", async () => {
        const repository = updateUserServices()
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        await expect(
            service.updateUserServices("user-1", { role: "owner" })
        ).rejects.toMatchObject({
            statusCode: 400,
            message: "Invalid role"
        })

        expect(repository.update).not.toHaveBeenCalled()
    })

    it("allows super admins to update role and tenant", async () => {
        const repository = updateUserServices()
        repository.update.mockResolvedValue({
            _id: "user-1",
            role: ROLES.CASHIER,
            tenantId: "tenant-2"
        })
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        const updated = await service.updateUserServices("user-1", {
            role: ROLES.CASHIER,
            tenantId: "tenant-2"
        })

        expect(repository.update).toHaveBeenCalledWith(
            { _id: "user-1" },
            { $set: { role: ROLES.CASHIER, tenantId: "tenant-2" } },
            { new: true, runValidators: true }
        )
        expect(updated).toEqual({
            _id: "user-1",
            role: ROLES.CASHIER,
            tenantId: "tenant-2"
        })
    })

    it("allows admins to submit no role change and rejects changing it", async () => {
        const repository = updateUserServices()
        repository.update.mockResolvedValue({ _id: "user-1" })
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        await service.updateUserServices("user-1", { role: ROLES.CASHIER })
        await expect(
            service.updateUserServices("user-1", { role: ROLES.ADMIN })
        ).rejects.toMatchObject({
            statusCode: 403,
            message: "Admin can only update cashier accounts"
        })
    })

    it("allows matching admin tenant values and rejects tenant changes", async () => {
        const repository = updateUserServices()
        repository.update.mockResolvedValue({ _id: "user-1" })
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        await service.updateUserServices("user-1", {
            name: "Updated",
            tenantId: "tenant-1"
        })

        await expect(
            service.updateUserServices("user-1", { tenantId: "tenant-2" })
        ).rejects.toMatchObject({
            statusCode: 403,
            message: "Admin cannot change a user's tenant"
        })
    })

    it("rejects updates with no user fields", async () => {
        const repository = updateUserServices()
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, repository)

        await expect(
            service.updateUserServices("user-1", {})
        ).rejects.toMatchObject({
            statusCode: 400,
            message: "No user fields provided for update"
        })

        expect(repository.update).not.toHaveBeenCalled()
    })

    it("returns 404 when the scoped user is not found", async () => {
        const repository = updateUserServices()
        repository.update.mockResolvedValue(null)
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, repository)

        await expect(
            service.updateUserServices("missing-user", { name: "Updated" })
        ).rejects.toMatchObject({
            statusCode: 404,
            message: "User not found"
        })
    })
})