import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    tenantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tenant",
        required: true,
        index: true,
    },
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
}, { timestamps: true });
export const Category = mongoose.model("Category", categorySchema)