import { Schema, model } from "mongoose";

const ProductSchema = new Schema(
    {
        name: { type: String, required: true },
        sallerId: { type: Schema.ObjectId, ref: "Saller" },
        categoryId: { type: Schema.ObjectId, ref: "Category" },
        imageUrl: { type: [String], default: [] },
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: false,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

ProductSchema.virtual("orders", {
    ref: "Order",
    localField: "_id",
    foreignField: "productId",
});

export default model("Product", ProductSchema);
