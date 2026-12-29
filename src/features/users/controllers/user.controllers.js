import User from "../models/userModel.js";
import { UserServices } from "../services/user.services.js";
export class UserControllers {
    constructor(userModel = User) {
        this.userModel = userModel
    }
    getTenantId(req) {
        const tenantId = req.user?.tenantId;
        return tenantId?._id ?? tenantId;
    }
    getRole(req) {
        return req.user?.role
    }
    // CREATE USER 
    async createUserController(req, res, next) {
        try {
            const tenantId = this.getTenantId(req);
            const currantRole = this.getRole(req);
            const userServices = new UserServices(
                tenantId,
                currantRole,
                this.userModel
            );
            const createdUser = await userServices.createUserServices(req.body);

            return res.status(201).json({
                success: true,
                message: "User created successfully",
                data: createdUser,
            });
        } catch (error) {
            next(error)

        }
    }
    // UPDATE USER 
    async updateUserController(req, res, next) {
        try {
            const tenantId = this.getTenantId(req);
            const currantRole = this.getRole(req);
            const userServices = new UserServices(
                tenantId,
                currantRole,
                this.userModel
            );
            const updatedUser = await userServices.updateUserServices(req.params.id, req.body);

            return res.status(200).json({
                success: true,
                message: "User updated successfully",
                data: updatedUser,
            });
        } catch (error) {
            return next(error);
        }
    }
    //  GET ALL USERS
    async getAllUsersController(req, res, next) {
        try {
            const userServices = new UserServices(
                this.getTenantId(req),
                this.getRole(req),
                this.userModel
            );
            const users = await userServices.getALLUsersServices();

            return res.status(200).json({
                success: true,
                message: "Users retrieved successfully",
                data: users,
            });
        } catch (error) {
            return next(error);
        }
    }
    // DELETE USER
    async deleteUserController(req, res, next) {
        try {
            const userServices = new UserServices(
                this.getTenantId(req),
                this.getRole(req),
                this.userModel
            );
            const deletedUser = await userServices.deleteUserServices(req.params.id);
            return res.status(200).json({
                success: true,
                message: "User deleted successfully",
                data: deletedUser,
            });
        } catch (error) {
            return next(error);
        }
    }

    // GET ONE USER BY ID
    async getUserByIdController(req, res, next) {
        try {
            const userServices = new UserServices(
                this.getTenantId(req),
                this.getRole(req),
                this.userModel
            );
            const user = await userServices.getUserByIdServices(req.params.id);

            return res.status(200).json({
                success: true,
                message: "User retrieved successfully",
                data: user,
            });
        } catch (error) {
            return next(error);
        }
    }

    // GET CURRANT USER 
    async currantUserController(req, res, next) {
        try {
            const userServices = new UserServices(
                this.getTenantId(req),
                this.getRole(req),
                this.userModel
            );
            const user = await userServices.getCurrantUserServices(req.user?.id);

            return res.status(200).json({
                success: true,
                message: "Current user retrieved successfully",
                data: user,
            });
        } catch (error) {
            return next(error);
        }
    }
}