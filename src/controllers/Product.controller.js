import Product from "../models/product.model.js";
import Saller from "../models/saller.models.js";
import Category from "../models/category.model.js";
import { BaseController } from "./Base.controller.js";
import { successRes } from "../utils/succes-res.js";
import fs from "fs";
import { join, basename } from "path/posix";

class ProductController extends BaseController {
    constructor() {
        super(Product, [
            { path: "sallerId" },
            { path: "categoryId" },
            { path: "orders" },
        ]);
    }

    async createProduct(req, res, next) {
        let imageUrl = [];
        try {
            const { name, sallerId, categoryId } = req.body;

            await ProductController.checkId(Saller, sallerId);
            await ProductController.checkId(Category, categoryId);

            for (let file of req?.files || []) {
                imageUrl.push(`/uploads/images/${file.filename}`);
            }

            const newProduct = await Product.create({
                name,
                sallerId,
                categoryId,
                imageUrl: imageUrl ?? "",
            });

            return successRes(res, newProduct);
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

    async updateProduct(req, res, next) {
        try {
            const id = req.params.id;
            await ProductController.checkId(Product, id);

            let { sallerId, categoryId } = req.body;

            if (sallerId) await ProductController.checkId(Saller, sallerId);

            if (categoryId)
                await ProductController.checkId(Category, categoryId);
            const updated = await Product.findByIdAndUpdate(id, req.body, {
                new: true,
            });

            return successRes(res, updated);
        } catch (error) {
            next(error);
        }
    }
}

export default new ProductController();
