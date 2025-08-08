import { connect } from "mongoose";

import config  from "../config/index.js";

export const connectDb = async () => {
    try {
        await connect(config.MONGO_URI);
        console.log("server connecting to DB");
    } catch (error) {
        console.error("error on connecting to db");
    }
};
