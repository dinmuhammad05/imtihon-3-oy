import { disconnect } from "mongoose";
import config from "../config/index.js";
import {connectDb } from "../db/index.js";
import Admin from "../models/admin.model.js";
import crypto from "../utils/Crypto.js";

(async function () {
    try {
        await connectDb();
        const hashedPassword = await crypto.encrypt(
            config.Admin.SuperAdminPassword
        );
        await Admin.create({
			fullName:'Ali',
            email: config.Admin.SuperAdminEmail,
            hashedPassword,
			phoneNumber:'+998908199751',
            role: "superAdmin",
        });
        console.log("super admin success created");
        await disconnect();
    } catch (error) {
        console.log("error in creating super Admin", error.message);
    }
})();
