import Joi from "joi";

class SallerValidator {
    static passRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    create() {
        return Joi.object({
            fullName: Joi.string().required(),
            phoneNumber: Joi.string().required(),
            email: Joi.string().email().required(),
            password: Joi.string()
                .pattern(SallerValidator.passRegex)
                .required(),
        });
    }

    signin() {
        return Joi.object({
            phoneNumber: Joi.string().required(),
            password: Joi.string().required(),
        });
    }

    update() {
        return Joi.object({
            fullName: Joi.string().optional(),
            phoneNumber: Joi.string().optional(),
            email: Joi.string().email().optional(),
            password: Joi.string()
                .pattern(SallerValidator.passRegex)
                .optional(),
        });
    }
    password() {
        return Joi.object({
            oldPassword: Joi.string().required(),
            newPassword: Joi.string()
                .pattern(SallerValidator.passRegex)
                .required(),
        });
    }

    forgetPassword() {
        return Joi.object({
            email: Joi.string().email().required(),
        });
    }

    confirmOTP() {
        return Joi.object({
            email: Joi.string().email().required(),
            otp: Joi.string().length(6).required(),
        });
    }

    confirmPassword() {
        return Joi.object({
            email: Joi.string().email().required(),
            newPassword: Joi.string()
                .pattern(SallerValidator.passRegex)
                .required(),
        });
    }
}

export default new SallerValidator();
