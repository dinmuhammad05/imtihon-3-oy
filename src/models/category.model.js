import { Schema, model } from "mongoose";

const CategorySchema = new Schema(
    {
        name: { type: String, required: true, unique: true },
        imageUrl: { type: [String], default: [] },
    },
    {
        timestamps: true,
        versionKey: false,
        virtuals: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

CategorySchema.virtual("products", {
    ref: "Product",
    localField: "_id",
    foreignField: "categoryId",
});

export default model("Category", CategorySchema);
