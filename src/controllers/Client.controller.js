import Client from "../models/client.models.js";
import { BaseController } from "./Base.controller.js";
import { generateOTP } from "../utils/generate-OTP.js";
import { sendToOTP } from "../utils/send-mail.js";
import redis from "../utils/Redis.js";
import crypto from "../utils/Crypto.js";
import { successRes } from "../utils/succes-res.js";
import { AppError } from "../error/AppError.js";
import token from "../utils/Token.js";
import config from "../config/index.js";

class ClientController extends BaseController {
    constructor() {
        super(Client, [
            { path: "orders" },
            { path: "payments" },
            { path: "wallet" },
        ]);
    }

    async registration(req, res, next) {
        try {
            const { email, phoneNumber, password } = req.body;

            const existsEmail = await Client.findOne({ email });
            if (existsEmail) throw new AppError("email already exists", 409);

            const existsPhone = await Client.findOne({ phoneNumber });
            if (existsPhone)
                throw new AppError("phone number already exists", 409);

            const hashedPassword = await crypto.encrypt(password);
            const OTP = generateOTP();

            sendToOTP(email, OTP);
            await redis.setData(
                email,
                JSON.stringify({
                    otp: OTP,
                    source: "register",
                    tempClient: {
                        ...req.body,
                        hashedPassword,
                        imageUrl: `/uploads/image/${req.file?.filename ?? ""}`,
                    },
                })
            );
            return successRes(res, {
                email,
                OTP,
                expirin: "3 minutes",
                confirmOTP: "127.0.0.1:1024/api/client/confirm-otp",
                requestMethod: "PATCH",
            });
        } catch (error) {
            next(error);
        }
    }

    async updateClient(req, res, next) {
        try {
            const id = req.params?.id;
            const client = await ClientController.checkId(Client, id);

            const { phoneNumber, email } = req.body;

            if (phoneNumber && phoneNumber !== client.phoneNumber) {
                const exists = await Client.findOne({ phoneNumber });
                if (exists) {
                    throw new AppError("phoneNumber already exists", 409);
                }
            }
            let isEmail = 0;
            if (email && email !== client.email) {
                isEmail = 1;
                const exists = await Client.findOne({ email });
                if (exists) {
                    throw new AppError("Email address already exists", 409);
                }
            }

            let imageUrl = client.image;
            if (req.file?.filename) {
                const oldPath = join(
                    process.cwd(),
                    "../uploads/images",
                    client.image?.split("/").pop()
                );
                if (existsSync(oldPath)) unlinkSync(oldPath);

                imageUrl = `/uploads/images/${req.file.filename}`;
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
                            imageUrl,
                        },
                    })
                );
                return successRes(res, {
                    email,
                    expirin: "3 minutes",
                    confirmOTP: "127.0.0.1:1024/api/client/confirm-otp",
                    requestMethod: "PATCH",
                });
            }
            const updatedClient = await Client.findByIdAndUpdate(
                id,
                {
                    ...req.body,
                    imageUrl,
                },
                { new: true }
            );

            return successRes(res, updatedClient);
        } catch (error) {
            next(error);
        }
    }

    async updatePasswordforClient(req, res, next) {
        try {
            const id = req.params.id;

            const client = await ClientController.checkId(Client, id);

            const { oldPassword, newPassword: newPassword } = req.body;
            const isMatchedPassword = await crypto.decrypt(
                oldPassword,
                client.hashedPassword
            );
            if (!isMatchedPassword) {
                throw new AppError("incorrect old password", 400);
            }
            const hashedPassword = await crypto.encrypt(newPassword);
            const updatedClient = await Client.findByIdAndUpdate(
                id,
                { hashedPassword },
                { new: true }
            );
            return successRes(res, updatedClient);
        } catch (error) {
            next(error);
        }
    }
    async signIn(req, res, next) {
        try {
            const { phoneNumber, password } = req.body;

            const client = await Client.findOne({ phoneNumber });
            console.log(phoneNumber, client);
            const isMatchPassword = await crypto.decrypt(
                password,
                client?.hashedPassword ?? ""
            );
            if (!isMatchPassword) {
                throw new AppError("phoneNumber or password incorrect", 400);
            }

            const playload = {
                id: client.id,
                role: client.role,
                isActive: client.isActive,
            };

            const accessToken = token.generateAccessToken(playload);
            const refreshToken = token.generateRefreshToken(playload);
            token.writeToCookie(res, "refreshTokenClient", refreshToken, 30);

            return successRes(res, {
                token: accessToken,
                client,
            });
        } catch (error) {
            next(error);
        }
    }

    async generateNewToken(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenClient;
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
            const client = await Client.findById(verifiedToken?.id);
            if (!client) {
                throw new AppError("forbidden user", 403);
            }
            const playload = {
                id: client._id,
                role: client.role,
                isActive: client.isActive,
            };
            const accessToken = token.generateAccessToken(playload);
            return successRes(res, {
                token: accessToken,
                client,
            });
        } catch (error) {
            next(error);
        }
    }

    async signOut(req, res, next) {
        try {
            const refreshToken = req.cookies?.refreshTokenClient;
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
            console.log(verifiedToken);

            const client = await Client.findById(verifiedToken?.id);
            if (!client) {
                throw new AppError("forbidden user", 403);
            }
            res.clearCookie("refreshTokenClient");
            return successRes(res, {});
        } catch (error) {
            next(error);
        }
    }

    async forgetPassword(req, res, next) {
        try {
            const { email } = req.body;
            const exists = await Client.findOne({ email });
            if (!exists) {
                throw new AppError("email address is not found", 404);
            }

            const otp = generateOTP();
            sendToOTP(email, otp);
            redis.setData(email, JSON.stringify({ otp: otp }));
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
            const { email, otp } = req.body;
            const checkOTP = await redis.getData(email);

            if (!checkOTP) {
                throw new AppError("OTP is incorrect or expired", 400);
            }

            const {
                otp: savedOTP,
                source,
                id,
                tempClient,
            } = JSON.parse(checkOTP);
            console.log(savedOTP);

            if (otp !== savedOTP) {
                throw new AppError("OTP is incorrect or expired", 400);
            }

            if (source === "register") {
                const createdClient = await Client.create(tempClient);
                const payload = {
                    id: createdClient.id,
                    role: createdClient.role,
                    isActive: createdClient.isActive,
                };

                const accessToken = token.generateAccessToken(payload);
                const refreshToken = token.generateRefreshToken(payload);

                token.writeToCookie(
                    res,
                    "refreshTokenClient",
                    refreshToken,
                    30
                );

                return successRes(
                    res,
                    {
                        message: "Registration confirmed successfully",
                        client: createdClient,
                        token: accessToken,
                    },
                    201
                );
            }

            if (source === "update") {
                const updatedClient = await Client.findByIdAndUpdate(
                    id,
                    tempClient,
                    { new: true }
                );

                return successRes(res, {
                    message: "Updating confirmed successfully",
                    client: updatedClient,
                });
            }

            return successRes(res, {
                confirmPasswordUrl: `${req.protocol}://${req.get(
                    "host"
                )}/api/client/confirm-password`,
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
            const client = await Client.findOne({ email });
            if (!client) {
                throw new AppError("email address is not found", 404);
            }
            const hashedPassword = await crypto.encrypt(newPassword);
            const updatedAdmin = await Client.findByIdAndUpdate(
                client._id,
                { hashedPassword },
                { new: true }
            );

            return successRes(res, updatedAdmin);
        } catch (error) {
            next(error);
        }
    }

    async getTopClients(req, res, next) {
        try {
            const result = await Order.aggregate([
                {
                    $group: {
                        _id: "$clientId",
                        totalPurchased: { $sum: "$summa" },
                        ordersCount: { $sum: 1 },
                    },
                },
                {
                    $sort: { totalPurchased: -1 },
                },
                {
                    $lookup: {
                        from: "clients",
                        localField: "_id",
                        foreignField: "_id",
                        as: "client",
                    },
                },
                {
                    $unwind: "$client",
                },
                {
                    $project: {
                        _id: 0,
                        client: "$client.fullName",
                        totalPurchased: 1,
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

export default new ClientController();
