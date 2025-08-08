import Category from "../models/category.model.js";
import { BaseController } from "./Base.controller.js";
import fs from "fs";
import { join, basename } from "path";
import { successRes } from "../utils/succes-res.js";

class CategoryController extends BaseController {
    constructor() {
        super(Category, [{ path: "products", populate: { path: "sallerId" } }]);
    }

    async createCategory(req, res, next) {
        let imageUrl = [];
        try {
            for (let file of req?.files || []) {
                imageUrl.push(`/uploads/images/${file.filename}`);
            }

            const data = await Category.create({
                ...req.body,
                imageUrl,
            });

            return successRes(res, data, 201);
        } catch (err) {
            if (imageUrl.length) {
                try {
                    for (let i = 0; i < imageUrl.length; i++) {
                        const fullPath = join(
                            process.cwd(),
                            "../uploads/images",
                            basename(imageUrl[i])
                        );
                        if (fs.existsSync(fullPath)) {
                            fs.unlinkSync(fullPath);
                            console.log(`${i}-chi file uchirildi`);
                        } else {
                            console.log(`file yoq: ${fullPath}`);
                        }
                    }
                } catch (unlinkErr) {
                    console.error("eror in deleted image:", unlinkErr.message);
                }
            }
            next(err);
        }
    }
}
export default new CategoryController();
