import Delivery from "../models/delivery.model.js";
import { BaseController } from "./Base.controller.js";

class DeliveryController extends BaseController {
    constructor() {
        super(Delivery, [
            { path: "orderId", populate: { path: "productId clientId" } },
        ]);
    }
    async createDelivery(data, next) {
        try {
            const newDelivery = await Delivery.create(data);
            return newDelivery;
        } catch (error) {
            next(error);
        }
    }
    async updateDelivery(deliveryId, data, next) {
        try {
            const updated = await Delivery.findByIdAndUpdate(deliveryId, data, {
                new: true,
            });

            if (!updated) {
                throw new AppError("Delivery topilmadi", 404);
            }

            return updated;
        } catch (error) {
            next(error);
        }
    }
}

export default new DeliveryController();
