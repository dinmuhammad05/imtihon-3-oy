import { Router } from "express";
import controller from "../controllers/Order.controller.js";
import { validate } from "../middleware/validate.js";
import validation from "../validation/OrderValidation.js";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";

const router = Router();

router
    .post("/", validate(validation.create), controller.createOrder)
    .get("/", AuthGuard, RolesGuard("superAdmin", "admin"), controller.getAll)
    .get(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        controller.getById
    )
	

export default router;
