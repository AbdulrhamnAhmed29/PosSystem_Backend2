import { jest } from "@jest/globals"

const { UserServices } = await import("../../features/users/services/user.services.js")
const { ROLES } = await import("../../constants/constants.js")

const createRepository = () => ({
    getAll: jest.fn(),
    getById: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
    create: jest.fn(),
    update: jest.fn()
})

const captureError = (action) => {
    try {
        action()
    } catch (error) {
        return error
    }
    throw new Error("Expected action to throw")
}

describe("getUserScopeFilter", () => {
    it("returns an empty filter for a super admin without an id", () => {
        const service = new UserServices(null, ROLES.SUPER_ADMIN, null, createRepository())

        expect(service.getUserScopeFilter()).toEqual({})
    })

    it("returns only the id filter for a super admin", () => {
        const service = new UserServices("ignored-tenant", ROLES.SUPER_ADMIN, null, createRepository())

        expect(service.getUserScopeFilter("user-1")).toEqual({
            _id: "user-1"
        })
    })

    it("scopes an admin filter to tenant and cashier role", () => {
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, createRepository())

        expect(service.getUserScopeFilter()).toEqual({
            tenantId: "tenant-1",
            role: ROLES.CASHIER
        })
    })

    it("adds the id to an admin scope filter", () => {
        const service = new UserServices("tenant-1", ROLES.ADMIN, null, createRepository())

        expect(service.getUserScopeFilter("user-1")).toEqual({
            _id: "user-1",
            tenantId: "tenant-1",
            role: ROLES.CASHIER
        })
    })

    it("requires a tenant for admins", () => {
        const service = new UserServices(null, ROLES.ADMIN, null, createRepository())

        const error = captureError(() => service.getUserScopeFilter("user-1"))

        expect(error).toMatchObject({
            statusCode: 400,
            message: "tenantId is required"
        })
    })

    it("rejects cashiers and other roles", () => {
        const service = new UserServices("tenant-1", ROLES.CASHIER, null, createRepository())

        const error = captureError(() => service.getUserScopeFilter("user-1"))

        expect(error).toMatchObject({
            statusCode: 403,
            message: "You do not have permission to access users"
        })
    })
})