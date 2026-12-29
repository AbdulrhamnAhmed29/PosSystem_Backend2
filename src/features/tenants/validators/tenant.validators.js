import { z } from "zod"

export class TenantValidators {
    static createTenantSchema = z.object({
        name: z.string().trim().min(1, "Name is required"),
        address: z.string().trim().min(1, "Address is required"),
        phone: z.string().trim().min(1, "Phone is required"),
        status: z.enum(["active", "suspended"]).optional()
    }).strict()

    static updateTenantSchema = z.object({
        name: z.string().trim().min(1, "Name cannot be empty").optional(),
        address: z.string().trim().min(1, "Address cannot be empty").optional(),
        phone: z.string().trim().min(1, "Phone cannot be empty").optional(),
        status: z.enum(["active", "suspended"]).optional()
    }).strict().refine(
        (payload) => Object.keys(payload).length > 0,
        "At least one tenant field is required"
    )
}
