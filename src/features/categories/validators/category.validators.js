import { z } from "zod"

export class CategoryValidators {
    static createCategorySchema = z.object({
        name: z.string().trim().min(1, "Name is required")
    }).strict()

    static updateCategorySchema = z.object({
        name: z.string().trim().min(1, "Name cannot be empty").optional()
    }).strict().refine(
        (payload) => Object.keys(payload).length > 0,
        "At least one category field is required"
    )
}
