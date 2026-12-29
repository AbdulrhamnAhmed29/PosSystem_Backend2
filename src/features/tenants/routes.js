import { Router } from "express"
import { authenticated } from "../../auth/middlewares/authnticated.js"
import { authorized } from "../../auth/middlewares/authorized.js"
import { ROLES } from "../../constants/constants.js"
import { validateBody } from "../../middlewares/middlewares.js"
import { TenantControllers } from "./controllers/tenant.controllers.js"
import { TenantValidators } from "./validators/tenant.validators.js"

const tenantRouter = Router()
const tenantControllers = new TenantControllers()

tenantRouter.use(authenticated)
tenantRouter.get(
    "/me",
    authorized(ROLES.ADMIN),
    tenantControllers.currantTenantController.bind(tenantControllers)
)
tenantRouter.patch(
    "/:id",
    validateBody(TenantValidators.updateTenantSchema),
    authorized(ROLES.ADMIN, ROLES.SUPER_ADMIN),
    tenantControllers.updateTenantController.bind(tenantControllers)
)
tenantRouter.use(authorized(ROLES.SUPER_ADMIN))
tenantRouter.post(
    "/",
    validateBody(TenantValidators.createTenantSchema),
    tenantControllers.createTenantController.bind(tenantControllers)
)
tenantRouter.get(
    "/",
    tenantControllers.getAllTenantsController.bind(tenantControllers)
)
tenantRouter.get(
    "/:id",
    tenantControllers.getTenantByIdController.bind(tenantControllers)
)

tenantRouter.delete(
    "/:id",
    tenantControllers.deleteTenantController.bind(tenantControllers)
)

export { tenantRouter }
export default tenantRouter
