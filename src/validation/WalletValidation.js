import Joi from "joi";

class WalletValidation {
    create() {
        return Joi.object({
            cardNumber: Joi.string().length(16).required(),
            clientId: Joi.string().length(24).hex().optional(),
            sallerId: Joi.string().length(24).hex().optional(),
            summa: Joi.number().min(0).optional(),
        });
    }

    updateWallet() {
        return Joi.object({
            cardNumber: Joi.string().min(16).max(16).optional(),
            sallerId: Joi.string().length(24).hex().optional(),
            clientId: Joi.string().length(24).hex().optional(),
            summa: Joi.number().min(0).optional(),
        });
    }
}

export default new WalletValidation();
