import Payment from "../models/payment.models.js";
import { BaseController } from "./Base.controller.js";

class PaymentController extends BaseController {
    constructor() {
        super(Payment, [
            { path: "clientId" },
            { path: "sallerId" },
            { path: "orderId" },
        ]);
    }

    async createPayment(data, next) {
        try {
            const newPayment = await Payment.create(data);
            return newPayment;
        } catch (error) {
            next(error);
        }
    }

    async updatePayment(orderId, data, next) {
        try {
            const updated = await Payment.findOneAndUpdate({ orderId }, data, {
                new: true,
            });

            if (!updated) {
                throw new AppError("Payment topilmadi", 404);
            }

            return updated;
        } catch (error) {
            next(error);
        }
    }
}
export default new PaymentController();
