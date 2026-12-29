import { Router } from "express";
import { authenticated } from "../../auth/middlewares/authnticated.js";
import { authorized } from "../../auth/middlewares/authorized.js";
import { ROLES } from "../../constants/constants.js";
import { validateBody } from "../../middlewares/middlewares.js";
import { BrandsControllers } from "./controllers/brands.controllers.js";
import { BrandsValidators } from "./validators/brands.validators.js";

const brandRouter = Router();
const brandsControllers = new BrandsControllers();

brandRouter.use(authenticated);
brandRouter.use(authorized(ROLES.ADMIN));

brandRouter.post(
    "/",
    validateBody(BrandsValidators.createBrandSchema),
    brandsControllers.createBrandController.bind(brandsControllers)
);
brandRouter.get(
    "/",
    brandsControllers.getAllBrandsController.bind(brandsControllers)
);
brandRouter.get(
    "/:id",
    brandsControllers.getBrandByIdController.bind(brandsControllers)
);
brandRouter.patch(
    "/:id",
    validateBody(BrandsValidators.updateBrandSchema),
    brandsControllers.updateBrandController.bind(brandsControllers)
);
brandRouter.delete(
    "/:id",
    brandsControllers.deleteBrandController.bind(brandsControllers)
);

export { brandRouter };
export default brandRouter;