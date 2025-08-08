import { Router } from "express";

import controller from "../controllers/Wallet.controller.js";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";
import { validate } from "../middleware/validate.js";
import validation from "../validation/WalletValidation.js";

const router = Router();

router
    .post("/topup-card", AuthGuard, RolesGuard("superAdmin", "admin", "ID"), controller.topUpCard)
    .post(
        "/",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        validate(validation.create),
        controller.create
    )

    .get("/", AuthGuard, RolesGuard("superAdmin", "admin"), controller.getAll)
    .get(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        controller.getById
    )
    .patch(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        validate(validation.updateWallet),
        controller.update
    )
    .delete(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        controller.delete
    );

export default router;
