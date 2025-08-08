import Joi from "joi";

class OrderValidation {
    create() {
        return Joi.object({
            productId: Joi.string().length(24).hex().required(),
            clientId: Joi.string().length(24).hex().required(),
            quantity: Joi.string().min(0).required(),
            summa: Joi.number().min(0).required(),
            address: Joi.string().required(),
        });
    }

    update() {
        return Joi.object({
            productId: Joi.string().length(24).hex().optional(),
            clientId: Joi.string().length(24).hex().optional(),
            quantity: Joi.string().min(0).optional(),
            summa: Joi.number().min(0).optional(),
            address: Joi.string().optional(),
        });
    }
}

export default new OrderValidation();
