import { Router } from "express";
import controller from "../controllers/Delivery.controller.js";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";

const router = Router();

router
    .get("/", AuthGuard, RolesGuard("superAdmin", "admin"), controller.getAll)
    .get(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        controller.getById
    )
    .patch(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        controller.update
    )
    .delete(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        controller.delete
    );

export default router;
