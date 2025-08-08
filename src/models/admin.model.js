import { Schema, model } from "mongoose";

const AdminSchema = new Schema(
    {
        fullName: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        phoneNumber: { type: String, required: true, unique: true },
        isActive: { type: Boolean, default: true },
        hashedPassword: { type: String, required: true },
        role: {type: String, default :"admin" },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

 

export default model("Admin", AdminSchema);