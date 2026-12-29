import mongoose from "mongoose";

const brandSchema = new mongoose.Schema({
    tenantId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tenant",
        required: true,
        index: true,
    },
    name: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
}, { timestamps: true });

export const Brand = mongoose.model("Brand", brandSchema)