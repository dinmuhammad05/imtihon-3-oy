import mongoose from "mongoose";
const { Schema, model } = mongoose;

const paymentSchema = new Schema(
    {
        sallerId: { type: Schema.ObjectId, ref: "Saller" },
        clientId: { type: Schema.ObjectId, ref: "Client" },
        orderId: { type: Schema.ObjectId, ref: "Order" },
        summa: { type: Number, required:true },
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default model("Payment", paymentSchema);
