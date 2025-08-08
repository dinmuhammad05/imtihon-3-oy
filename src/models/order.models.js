import { Schema, model } from "mongoose";

const OrderSchema = new Schema(
    {
        productId: { type: Schema.ObjectId, ref: "Product" },
        clientId: { type: Schema.ObjectId, ref: "Client" },
        quantity: { type: Number, required: true },
        summa: { type: Number, rqeuired: true },
    },
    {
        timestamps: true,
        versionKey: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
        toJSON: { virtuals: true },
    }
);

OrderSchema.virtual("payment", {
    ref: "Payment",
    localField: "_id",
    foreignField: "orderId",
    justOne: true,
});

OrderSchema.virtual("delivery", {
    ref: "Delivery",
    localField: "_id",
    foreignField: "orderId",
    justOne: true,
});

export default model("Order", OrderSchema);
