import Saller from "../models/saller.models.js";
import { AppError } from "../error/AppError.js";
import { BaseController } from "./Base.controller.js";
import { generateOTP } from "../utils/generate-OTP.js";
import { sendToOTP } from "../utils/send-mail.js";
import redis from "../utils/Redis.js";
import crypto from "../utils/Crypto.js";
import { successRes } from "../utils/succes-res.js";
import token from "../utils/Token.js";
import config from "../config/index.js";

class SallerController extends BaseController {
    constructor() {
        super(Saller, [
            { path: "products" },
            { path: "payments" },
            { path: "wallet" },
        ]);
    }

    async createSaller(req, res, next) {
        try {
            const { email, phoneNumber, password } = req.body;

            const existsEmail = await Saller.findOne({ email });

            if (existsEmail) throw new AppError("email already exists", 409);

            const existsPhone = await Saller.findOne({ phoneNumber });
            if (existsPhone)
                throw new AppError("phone number already exists", 409);

            const hashedPassword = await crypto.encrypt(password);
            delete req.body.password;

            const newSaller = await Saller.create({
                ...req.body,
                hashedPassword,
            });

            return successRes(res, newSaller, 201);
        } catch (error) {
            next(error);
        }
    }

    async updateSaller(req, res, next) {
        try {
            const id = req.params?.id;
            const saller = await SallerController.checkId(Saller, id);

            const { phoneNumber, email, password } = req.body;

            if (phoneNumber && phoneNumber !== saller.phoneNumber) {
                const exists = await Saller.findOne({ phoneNumber });
                if (exists) {
                    throw new AppError("phoneNumber already exists", 409);
                }
            }
            let isEmail = 0;
            if (email && email !== saller.email) {
                isEmail = 1;
                const exists = await Saller.findOne({ email });
                if (exists) {
                    throw new AppError("Email address already exists", 409);
                }
            }

            if (isEmail) {
                const OTP = generateOTP();

                sendToOTP(email, OTP);
                await redis.setData(
                    email,
                    JSON.stringify({
                        otp: OTP,
                        source: "update",
                        id,
                        tempClient: {
                            ...req.body,
                        },
                    })
                );
                return successRes(res, {
                    email,
                    expirin: "3 minutes",
                    confirmOTP: "127.0.0.1:1024/api/saller/confirm-otp",
                    requestMethod: "PATCH",
                });
            }
            let hashedPassword = saller.hashedPassword;
            if (password) hashedPassword = await crypto.encrypt(password);

            const updatedSaller = await Saller.findByIdAndUpdate(
                id,
                {
                    ...req.body,
                    hashedPassword,
                },
                { new: true }
            );

            return successRes(res, updatedSaller);
        } catch (error) {
            next(error);
        }
    }

    async signIn(req, res, next) {
        try {
            const { phoneNumber, password } = req.body;
            const saller = await Saller.findOne({ phoneNumber });
            const isMatchPassword = await crypto.decrypt(
                password,
                saller?.hashedPassword ?? ""
            );
            if (!isMatchPassword) {
                throw new AppError("phoneNumber or password incorrect", 400);
            }

            const playload = {
                id: saller.id,
                role: saller.role,
                isActive: saller.isActive,
            };

            const accessToken = token.generateAccessToken(playload);
            const refreshToken = token.generateRefreshToken(playload);
            token.writeToCookie(res, "refreshTokenSaller", refreshToken, 30);

            return successRes(res, {
                token: accessToken,
                saller,
            });
        } catch (error) {
            next(error);
        }
    }

    async generateNewToken(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenSaller;
            if (!refreshToken) {
                throw new AppError("refresh token not found", 401);
            }
            const verifiedToken = token.verifyToken(
                refreshToken,
                config.Token.Refresh_Token_Key
            );
            if (!verifiedToken) {
                throw new AppError("refresh token expire", 401);
            }
            const saller = await Saller.findById(verifiedToken?.id);
            if (!saller) {
                throw new AppError("forbidden user", 403);
            }
            const playload = {
                id: saller._id,
                role: saller.role,
                isActive: saller.isActive,
            };
            const accessToken = token.generateAccessToken(playload);
            return successRes(res, {
                token: accessToken,
                saller,
            });
        } catch (error) {
            next(error);
        }
    }

    async signOut(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenSaller;
            if (!refreshToken) {
                throw new AppError("refresh tooken not found", 401);
            }

            const verifiedToken = token.verifyToken(
                refreshToken,
                config.Token.Refresh_Token_Key
            );
            if (!verifiedToken) {
                throw new AppError("refresh token expire", 401);
            }
            const saller = await Saller.findById(verifiedToken?.id);
            if (!saller) {
                throw new AppError("forbidden user", 403);
            }
            res.clearCookie("refreshTokenSaller");
            return successRes(res, {});
        } catch (error) {
            next(error);
        }
    }

    async updatePasswordforSaller(req, res, next) {
        try {
            const id = req.params.id;

            const saller = await Saller.checkId(Saller, id);

            const { oldPassword, newPassword: newPassword } = req.body;
            const isMatchedPassword = await crypto.decrypt(
                oldPassword,
                saller.hashedPassword
            );
            if (!isMatchedPassword) {
                throw new AppError("incorrect old password", 400);
            }
            const hashedPassword = await crypto.encrypt(newPassword);
            const updatedSaller = await Saller.findByIdAndUpdate(
                id,
                { hashedPassword },
                { new: true }
            );
            return successRes(res, updatedSaller);
        } catch (error) {
            next(error);
        }
    }

    async forgetPassword(req, res, next) {
        try {
            const { email } = req.body;
            const exists = await Saller.findOne({ email });
            if (!exists) {
                throw new AppError("email address is not found", 404);
            }

            const otp = generateOTP();
            sendToOTP(email, JSON.stringify({ otp }));
            await redis.setData(email, otp);
            return successRes(res, {
                email,
                otp,
                exprin: "3 minutes",
            });
        } catch (error) {
            next(error);
        }
    }

    async confirmOTP(req, res, next) {
        try {
            const { email, OTP } = req.body;
            const checkOTP = await redis.getData(email);

            if (!checkOTP)
                throw new AppError("OTP is incorrect or expired", 400);
            const { otp, source, id, tempClient } = JSON.parse(checkOTP);

            if (OTP !== otp) throw new AppError("OTP is incorrect", 400);

            if (source === "update") {
                const updatedSaller = await Saller.findByIdAndUpdate(
                    id,
                    tempClient,
                    { new: true }
                );

                return successRes(res, {
                    message: "Updating confirmed successfully",
                    client: updatedSaller,
                });
            }

            return successRes(res, {
                confirmPasswordUrl: "127.0.1:1024/api/saller/confirm-password",
                requestMethod: "PATCH",
                email,
            });
        } catch (error) {
            next(error);
        }
    }

    async confirmPassword(req, res, next) {
        try {
            const { email, newPassword } = req.body;
            const saller = await Saller.findOne({ email });
            if (!saller) {
                throw new AppError("email address is not found", 404);
            }
            const hashedPassword = await crypto.encrypt(newPassword);
            const updatedSaller = await Saller.findByIdAndUpdate(
                saller._id,
                { hashedPassword },
                { new: true }
            );

            return successRes(res, updatedSaller);
        } catch (error) {
            next(error);
        }
    }

    async getTopSallers(req, res, next) {
        try {
            const result = await Order.aggregate([
                {
                    $lookup: {
                        from: "products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "product",
                    },
                },
                { $unwind: "$product" },
                {
                    $group: {
                        _id: "$product.sallerId",
                        totalSales: { $sum: "$summa" },
                        ordersCount: { $sum: 1 },
                    },
                },
                {
                    $sort: { totalSales: -1 },
                },
                {
                    $lookup: {
                        from: "sallers",
                        localField: "_id",
                        foreignField: "_id",
                        as: "saller",
                    },
                },
                {
                    $unwind: "$saller",
                },
                {
                    $project: {
                        _id: 0,
                        saller: "$saller.fullName",
                        totalSales: 1,
                        ordersCount: 1,
                    },
                },
            ]);

            return res.status(200).json({ status: "success", data: result });
        } catch (error) {
            next(error);
        }
    }
}

export default new SallerController();
