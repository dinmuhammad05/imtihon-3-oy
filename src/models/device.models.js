import { Schema } from "mongoose";

export const deviceSchema = new Schema(
    {
        deviceId: {
            type: String,
            required: true,
            unique: true,
        },
        osNmae: { type: String },
        clientType: { type: String },
        clientName: { type: String },
        deviceNAme: { type: String },
    },
    { timestamps: true, versionKey: false }
);

