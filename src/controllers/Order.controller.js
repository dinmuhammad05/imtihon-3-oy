import Order from "../models/order.models.js";
import Product from "../models/product.model.js";
import Client from "../models/client.models.js";
import Wallet from "../models/wallet.models.js";
import Payment from "../models/payment.models.js";
import Delivery from "../models/delivery.model.js";
import payment from "./Payment.controller.js";
import delivery from "./Delivery.controller.js";
import { successRes } from "../utils/succes-res.js";
import { AppError } from "../error/AppError.js";
import { BaseController } from "./Base.controller.js";

class OrderController extends BaseController {
    constructor() {
        super(Order, [
            { path: "productId", populate: { path: "sallerId categoryId" } }, // nested
            { path: "clientId" },
            { path: "payment" },
            { path: "delivery" },
        ]);
    }
    async createOrder(req, res, next) {
        try {
            const { productId, clientId, summa, address, quantity } = req.body;

            const product = await OrderController.checkId(Product, productId);
            await OrderController.checkId(Client, clientId);

            const clientWallet = await Wallet.findOne({ clientId });
            if (!clientWallet || clientWallet.summa < summa) {
                throw new AppError("Clientda yetarli mablag' mavjud emas", 400);
            }

            const newOrder = await Order.create({
                productId,
                clientId,
                summa,
                address,
                quantity,
            });

            let newPayment;
            try {
                newPayment = await payment.createPayment(
                    {
                        orderId: newOrder._id,
                        clientId,
                        sallerId: product.sallerId,
                        summa,
                    },
                    next
                );
            } catch (err) {
                await Order.findByIdAndDelete(newOrder._id);
                throw new AppError(
                    "Payment yaratishda xatolik: " + err.message,
                    500
                );
            }

            let newDelivery;
            try {
                newDelivery = await delivery.createDelivery(
                    {
                        address,
                        orderId: newOrder._id,
                    },
                    next
                );
            } catch (err) {
                await Promise.all([
                    Payment.findByIdAndDelete(newPayment._id),
                    Order.findByIdAndDelete(newOrder._id),
                ]);
                throw new AppError(
                    "Delivery yaratishda xatolik: " + err.message,
                    500
                );
            }

            await Wallet.findOneAndUpdate(
                { clientId },
                { $inc: { balance: -summa } }
            );

            const sallerWallet = await Wallet.findOneAndUpdate(
                { sallerId: product.sallerId },
                { $inc: { balance: summa } }
            );

            if (!sallerWallet) {
                await Promise.all([
                    Delivery.findByIdAndDelete(newDelivery._id),
                    Payment.findByIdAndDelete(newPayment._id),
                    Order.findByIdAndDelete(newOrder._id),
                    Wallet.findOneAndUpdate(
                        { clientId },
                        { $inc: { balance: summa } }
                    ),
                ]);
                throw new AppError("Saller uchun wallet mavjud emas", 400);
            }

            return successRes(res, {
                order: newOrder,
                payment: newPayment,
                delivery: newDelivery,
            });
        } catch (error) {
            next(error);
        }
    }

    async updateOrder(req, res, next) {
        try {
            const id = req.params.id;
            const { productId, clientId, summa, address, quantity } = req.body;

            const oldOrder = await OrderController.checkId(Order, id);
            const oldPayment = await Payment.findOne({ orderId: id });
            const oldDelivery = await Delivery.findOne({ orderId: id });

            let product = oldOrder.productId;
            if (productId) {
                product = await OrderController.checkId(Product, productId);
            }

            if (clientId) {
                await OrderController.checkId(Client, clientId);
            }

            const clientWallet = await Wallet.findOne({
                clientId: clientId || oldOrder.clientId,
            });
            const sallerWallet = await Wallet.findOne({
                sallerId: product.sallerId,
            });

            if (!clientWallet || !sallerWallet) {
                throw new AppError("Client yoki saller wallet topilmadi", 400);
            }

            const deltaSumma = summa - oldOrder.summa;

            if (deltaSumma > 0 && clientWallet.balance < deltaSumma) {
                throw new AppError(
                    "Clientda qo'shimcha mablag' yetarli emas",
                    400
                );
            }

            const updatedOrder = await Order.findByIdAndUpdate(
                id,
                {
                    productId: productId || oldOrder.productId,
                    clientId: clientId || oldOrder.clientId,
                    summa: summa || oldOrder.summa,
                    quantity: quantity || oldOrder.quantity,
                    address: address || oldOrder.address,
                },
                { new: true }
            );

            const updatedPayment = await payment.updatePayment(
                id,
                {
                    orderId: id,
                    clientId: clientId || oldOrder.clientId,
                    sallerId: product.sallerId,
                    summa: summa || oldOrder.summa,
                },
                next
            );

            let updatedDelivery = oldDelivery;
            if (address && oldDelivery) {
                updatedDelivery = await delivery.updateDelivery(
                    oldDelivery._id,
                    { address, orderId: id },
                    next
                );
            }

            if (deltaSumma !== 0) {
                await Wallet.findOneAndUpdate(
                    { clientId: clientId || oldOrder.clientId },
                    { $inc: { balance: -deltaSumma } }
                );

                await Wallet.findOneAndUpdate(
                    { sallerId: product.sallerId },
                    { $inc: { balance: deltaSumma } }
                );
            }

            return successRes(res, {
                updatedOrder,
                updatedPayment,
                updatedDelivery,
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new OrderController();
