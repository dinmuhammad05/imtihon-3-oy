import { Router } from "express";
import controller from "../controllers/Client.controller.js";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";
import { validate } from "../middleware/validate.js";
import validation from "../validation/ClientValidation.js";
import { requestLimit } from "../utils/request-limit.js";

const router = Router();

router
    .post(
        "/",
        AuthGuard,
        RolesGuard("superAdmin"),
        validate(validation.create),
        controller.registration
    )
    .post(
        "/signin",
        requestLimit(60, 10),
        validate(validation.signin),
        controller.signIn
    )
    .post("/token", controller.generateNewToken)
    .post("/signout", controller.signOut)

    .get("/", AuthGuard, RolesGuard("superAdmin"), controller.getAll)
    .get("/:id", AuthGuard, RolesGuard("superAdmin", "ID"), controller.getById)
    .get(
        "/top-clients",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        controller.getTopClients
    )

    .patch(
        "/password/:id",
        AuthGuard,
        RolesGuard("superAdmin", "ID"),
        validate(validation.password),
        controller.updatePasswordforClient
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
        "/confirm-password",
        validate(validation.confirmPassword),
        controller.confirmPassword
    )
    .patch("/:id", AuthGuard, RolesGuard("superAdmin", "ID"), controller.update)

    .delete("/:id", AuthGuard, RolesGuard("superAdmin"), controller.delete);

export default router;
