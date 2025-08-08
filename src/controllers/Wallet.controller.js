import Wallet from "../models/wallet.models.js";
import { BaseController } from "./Base.controller.js";
import Saller from "../models/saller.models.js";
import Client from "../models/client.models.js";
import { successRes } from "../utils/succes-res.js";
import { AppError } from "../error/AppError.js";

class WalletController extends BaseController {
    constructor() {
        super(Wallet, [{ path: "clientId" }, { path: "sallerId" }]);
    }

    async createWallet(req, res, next) {
        try {
            const { clientId, sallerId } = req.body;
            if (clientId) await WalletController.checkId(Client, clientId);

            if (sallerId) await WalletController.checkId(Saller, sallerId);

            if (!sallerId && !clientId)
                throw new AppError("owner card required", 400);
            const newWallet = await Wallet.create(req.body);

            return successRes(res, newWallet, 201);
        } catch (error) {
            next(error);
        }
    }

    async updateWallet(req, res, next) {
        try {
            const id = req.params.id;
            await WalletController.checkId(Wallet, id);
            const { clientId, sallerId } = req.body;
            if (clientId) await WalletController.checkId(Client, clientId);

            if (sallerId) await WalletController.checkId(Saller, sallerId);

            if (!clientId && !sallerId)
                throw new AppError("owner card required", 400);

            const updated = await Wallet.findByIdAndUpdate(req.body);

            return successRes(res, updated, 201);
        } catch (error) {
            next(error);
        }
    }

    async topUpCard(req, res, next) {
        try {
            const { cardNumber, summa: summaReq } = req.body;
            console.log(summaReq);

            if (summaReq < 0) throw new AppError("summa must be positiv");
            const wallet = await Wallet.findOne({ cardNumber });
            if (!wallet) throw new AppError("card not found", 404);

            const summa = summaReq + wallet.summa;
            const updatedWallet = await Wallet.findByIdAndUpdate(
                wallet._id,
                { summa },
                { new: true }
            );

            return successRes(res, updatedWallet);
        } catch (error) {
            next(error);
        }
    }
}

export default new WalletController();
