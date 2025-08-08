import controller from "../controllers/Saller.controller.js";
import { Router } from "express";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";
import { requestLimit } from "../utils/request-limit.js";
import { validate } from "../middleware/validate.js";
import validation from "../validation/SallerValidation.js";

const router = Router();

router
    .post(
        "/",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        validate(validation.create),
        controller.createSaller
    )
    .post(
        "/signin",
        requestLimit(60, 10),
        validate(validation.signin),
        controller.signIn
    )
    .post("/token", controller.generateNewToken)
    .post("/signout", controller.signOut)

    .get("/", AuthGuard, RolesGuard("superAdmin", "admin"), controller.getAll)
    .get(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        controller.getById
    )
    .get(
        "/top-sallers",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        controller.getTopSallers
    )

    .patch(
        "/forget-password",
        validate(validation.forgetPassword),
        controller.forgetPassword
    )
    .patch(
        "/confirm-otp",
        validate(validation.confirmOTP),
        controller.confirmOTP
    )
    .patch(
        "/confirm-pssword",
        validate(validation.confirmPassword),
        controller.confirmPassword
    )
    .patch(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        validate(validation.update),
        controller.updateSaller
    )

    .delete(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin", "ID"),
        controller.delete
    );

export default router;
