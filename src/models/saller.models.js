import { Schema, model } from "mongoose";

import { deviceSchema } from "./device.models.js";

const SallerSchema = new Schema(
    {
        fullName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        phoneNumber: { type: String, required: true, unique: true },
        isActive: { type: Boolean, default: true },
        hashedPassword: { type: String, required: true },
        imageUrl: { type: String },
        role: { type: String, default: "saller" },
        device: [deviceSchema],
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

SallerSchema.virtual("products", {
    ref: "Product",
    localField: "_id",
    foreignField: "sallerId",
});

SallerSchema.virtual("payments", {
    ref: "Payment",
    localField: "_id",
    foreignField: "sallerId",
});

SallerSchema.virtual("wallet", {
    ref: "Wallet",
    localField: "_id",
    foreignField: "sallerId",
    justOne: true,
});

export default model("Saller", SallerSchema);
