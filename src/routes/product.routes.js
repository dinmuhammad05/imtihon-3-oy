import { Router } from "express";

import controller from "../controllers/Product.controller.js";
import { validate } from "../middleware/validate.js";
import validation from "../validation/ProductValidation.js";
import { AuthGuard } from "../guards/Auth.guard.js";
import { RolesGuard } from "../guards/role.guard.js";
import { uploadFile } from "../middleware/fileUpload.js";

const router = Router();

router
    .post(
        "/",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        validate(validation.create),
		uploadFile.array('file', 5),
        controller.createProduct
    )

    .get("/", controller.getAll)
    .get("/:id", controller.getById)

    .patch(
        "/:id",
        AuthGuard,
        RolesGuard("superAdmin", "admin"),
        validate(validation.update),
        controller.update
    )

    .delete("/:id", AuthGuard, RolesGuard("superAdmin", "admin"));

export default router;
