import { Router } from "express";
import { validateBody } from "../middlewares/middlewares.js";

import { loginSchema } from "./validators/loginValidation.js";
import { AuthControllers } from "./controllers/auth.controllers.js";

export const AuthRoutes = Router();
const authControllers = new AuthControllers();

AuthRoutes.post(
  "/register",
  // validateBody(createUserSchema),
  authControllers.registerController.bind(authControllers)
);
AuthRoutes.post(
  "/login",
  validateBody(loginSchema),
  authControllers.loginController.bind(authControllers)
);
AuthRoutes.post("/logout", authControllers.logoutController.bind(authControllers));