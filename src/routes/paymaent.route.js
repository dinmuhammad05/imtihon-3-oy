import { Router } from "express";
import controller from "../controllers/Payment.controller.js";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";

const router = Router();

router
    .get("/", AuthGuard, RolesGuard("superAdmin", "admin"), controller.getAll)
    .get("/:id", AuthGuard, RolesGuard("superAdmin", "admin", "ID"))
    .patch(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        controller.update
    )
    .delete("/:id", AuthGuard, RolesGuard("superAdmin", "admin"));

export default router;
