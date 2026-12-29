import { AuthServices } from "../services/auth.services.js";

export class AuthControllers {
    constructor(authServices) {
        this.authServices = authServices || new AuthServices();
    }

    async registerController(req, res, next) {
        try {
            const user = await this.authServices.register(req.body);

            return res.status(201).json({
                success: true,
                message: "Registered successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            });
        } catch (error) {
            return next(error);
        }
    }

    async loginController(req, res, next) {
        try {
            const { token, user } = await this.authServices.login(req.body);

            return res
                .cookie("token", token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict",
                    path: "/",
                    maxAge: 24 * 60 * 60 * 1000,
                })
                .status(200)
                .json({
                    success: true,
                    message: "Login successful",
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        tenantId: user.tenantId,
                    },
                });
        } catch (error) {
            return next(error);
        }
    }

    logoutController(req, res) {
        return res
            .clearCookie("token", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
                path: "/",
            })
            .status(200)
            .json({
                success: true,
                message: "Logout successful",
            });
    }
}