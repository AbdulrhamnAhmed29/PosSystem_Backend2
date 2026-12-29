import { Router } from "express"
import { authenticated } from "../../auth/middlewares/authnticated.js"
import { authorized } from "../../auth/middlewares/authorized.js"
import { ROLES } from "../../constants/constants.js"
import { validateBody } from "../../middlewares/middlewares.js"
import { CategoryControllers } from "./controllers/category.controllers.js"
import { CategoryValidators } from "./validators/category.validators.js"

const categoryRouter = Router()
const categoryControllers = new CategoryControllers()

categoryRouter.use(authenticated)
categoryRouter.use(authorized(ROLES.ADMIN))

categoryRouter.post(
    "/",
    validateBody(CategoryValidators.createCategorySchema),
    categoryControllers.createCategoryController.bind(categoryControllers)
)
categoryRouter.get(
    "/",
    categoryControllers.getAllCategoriesController.bind(categoryControllers)
)
categoryRouter.get(
    "/:id",
    categoryControllers.getCategoryByIdController.bind(categoryControllers)
)
categoryRouter.patch(
    "/:id",
    validateBody(CategoryValidators.updateCategorySchema),
    categoryControllers.updateCategoryController.bind(categoryControllers)
)
categoryRouter.delete(
    "/:id",
    categoryControllers.deleteCategoryController.bind(categoryControllers)
)

export { categoryRouter }
export default categoryRouter