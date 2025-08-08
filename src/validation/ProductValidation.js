import Joi from "joi";

class ProductValidation {
    create() {
        return Joi.object({
            name: Joi.string().required(),
            categoryId: Joi.string().length(24).hex().required(),
            sallerId: Joi.string().length(24).hex().required(),
        });
    }

    update() {
        return Joi.object({
            name: Joi.string().required(),
            categoryId: Joi.string().length(24).hex().optional(),
            sallerId: Joi.string().length(24).hex().optional(),
        });
    }
}

export default new ProductValidation();
