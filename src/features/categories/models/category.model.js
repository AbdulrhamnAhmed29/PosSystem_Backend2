import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    tenantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tenant",
        required: true,
        index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true },
}, { timestamps: true });

categorySchema.index({ tenantId: 1, slug: 1 }, { unique: true });

export const Category = mongoose.model("Category", categorySchema)