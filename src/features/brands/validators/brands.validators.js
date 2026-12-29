import { z } from "zod";

const categoryId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid category id");

export class BrandsValidators {
    static createBrandSchema = z.object({
        name: z.string().trim().min(1, "Name is required"),
        category: categoryId.nullable().optional()
    }).strict();

    static updateBrandSchema = z.object({
        name: z.string().trim().min(1, "Name cannot be empty").optional(),
        category: categoryId.nullable().optional()
    }).strict().refine(
        (payload) => Object.keys(payload).length > 0,
        "At least one brand field is required"
    );
}
