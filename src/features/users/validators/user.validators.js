import { z } from "zod";
import { ROLES } from "../../../constants/constants.js";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid tenantId");
const roleSchema = z.enum([
    ROLES.SUPER_ADMIN,
    ROLES.ADMIN,
    ROLES.CASHIER,
]);

export class UserValidators {
    static createUserSchema = z.object({
        name: z.string().trim().min(1, "Name is required"),
        email: z.string().trim().email("A valid email is required").toLowerCase(),
        password: z.string().min(1, "Password is required"),
        tenantId: objectIdSchema.optional(),
        role: roleSchema.optional(),
    }).strict();

    static updateUserSchema = z.object({
        name: z.string().trim().min(1, "Name cannot be empty").optional(),
        email: z.string().trim().email("A valid email is required").toLowerCase().optional(),
        password: z.string().min(1, "Password cannot be empty").optional(),
        tenantId: objectIdSchema.optional(),
        role: roleSchema.optional(),
    }).strict().refine(
        (payload) => Object.keys(payload).length > 0,
        "At least one user field is required"
    );
}