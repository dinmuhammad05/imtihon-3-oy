import { Schema, model } from "mongoose";

import { deviceSchema } from "./device.models.js";

const ClientSchema = new Schema(
    {
        fullName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        phoneNumber: { type: String, required: true, unique: true },
        isActive: { type: Boolean, default: true },
        hashedPassword: { type: String, required: true },
        imageUrl: { type: String },
        role: { type: String, default: "client" },
        device: [deviceSchema],
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

ClientSchema.virtual("orders", {
    ref: "Order",
    localField: "_id",
    foreignField: "clientId",
});

ClientSchema.virtual("payments", {
    ref: "Payment",
    localField: "_id",
    foreignField: "clientId",
});

ClientSchema.virtual("wallet", {
    ref: "Wallet",
    localField: "_id",
    foreignField: "clientId",
    justOne: true,
});


export default model("Client", ClientSchema);
