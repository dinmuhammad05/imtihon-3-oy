import {Schema, model} from "mongoose";

const deliverySchema = new Schema(
    {
        address: { type: String, required: true },
        orderId: { type: Schema.ObjectId, ref: "Order" },
        status: {
            type: String,
            enum: ["in process", "completed", "canseled"],
            default: "in process",
        },
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default model("Delivery", deliverySchema);