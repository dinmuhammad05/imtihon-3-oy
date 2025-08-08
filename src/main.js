import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import expressWinston from "express-winston";
import { join } from "path";

import config from "./config/index.js";
import { connectDb } from "./db/index.js";
import { globalErrorHandle } from "./error/global-handle-error.js";
import router from "./routes/index.routes.js";
import logger from "./helpers/log/logger.js";

const app = express();

app.use(
    cors({
        origin: "*",
    })
);

app.use(helmet());

const PORT = config.PORT;

app.use(express.json());

app.use(cookieParser());

await connectDb();

app.use("/api", router);

app.use("/uploads", express.static(join(process.cwd(), "../uploads")));

app.use(
    expressWinston.errorLogger({
        winstonInstance: logger,
    })
);

app.use(globalErrorHandle);

app.listen(PORT, () => console.log("server running on port:", PORT));
