import { Router } from "express";
import { authenticated } from "../../auth/middlewares/authnticated.js";
import { validateBody } from "../../middlewares/middlewares.js";
import { UserControllers } from "./controllers/user.controllers.js";
import { UserValidators } from "./validators/user.validators.js";
import { authorized } from "../../auth/middlewares/authorized.js";
import { ROLES } from "../../constants/constants.js";

const userRouter = Router();
const userControllers = new UserControllers();

userRouter.use(authenticated);
userRouter.use(authorized(ROLES.SUPER_ADMIN, ROLES.ADMIN));


userRouter.post(
    "/",
    validateBody(UserValidators.createUserSchema),
    userControllers.createUserController.bind(userControllers)
);
userRouter.get(
    "/",
    userControllers.getAllUsersController.bind(userControllers)
);
userRouter.get(
    "/me",
    userControllers.currantUserController.bind(userControllers)
);
userRouter.get(
    "/:id",
    userControllers.getUserByIdController.bind(userControllers)
);
userRouter.patch(
    "/:id",
    validateBody(UserValidators.updateUserSchema),
    userControllers.updateUserController.bind(userControllers)
);
userRouter.delete(
    "/:id",
    userControllers.deleteUserController.bind(userControllers)
);

export { userRouter };
export default userRouter;
