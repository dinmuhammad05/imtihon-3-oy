import { Schema, model } from "mongoose";

const wslletSchema = new Schema(
    {
        cardNumber: { type: String, required: true },
        isActive: { type: Boolean, default: true },
        sallerId: { type: Schema.ObjectId, ref: "Saller" },
        clientId: { type: Schema.ObjectId, ref: "Client" },
        summa: { type: Number, default: 0 },
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default model("Wallet", wslletSchema);
