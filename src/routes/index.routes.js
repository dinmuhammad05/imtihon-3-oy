import { Router } from "express";

import adminRouter from "./admin.routes.js";
import sallerRouter from "./saller.route.js";
import walletRouter from "./wallet.route.js";
import clientRouter from "./client.route.js";
import categoryRouter from "./category.route.js";
import productRouter from "./product.routes.js";
import orderRuter from "./order.route.js";
import paymentRouter from "./paymaent.route.js";
import deliveryRouter from "./delivery.route.js";

const router = Router();

router
    .use("/admin", adminRouter)
    .use("/saller", sallerRouter)
    .use("/wallet", walletRouter)
    .use("/client", clientRouter)
    .use("/category", categoryRouter)
    .use("/product", productRouter)
    .use("/order", orderRuter)
    .use("/payment", paymentRouter)
    .use("/delivery", deliveryRouter);

export default router;
