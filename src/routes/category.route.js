import { Router } from "express";

import controller from "../controllers/Category.controller.js";
import { uploadFile } from "../middleware/fileUpload.js";
const router = Router();

// router.post("/", uploadFile.array("file", 5), controller.createCategory());
router
    .post("/", uploadFile.array("file", 5), controller.createCategory)
    .get("/", controller.getAll)
    .get("/:id", controller.getById)
    .patch("/:id", controller.update)
    .delete("/:id", controller.delete);

export default router;
