import {Router} from "express";
import {AdminController} from "../controller/adminController.ts";
import {AdminValidation} from "../validation/adminValidation.ts";
import AdminRouteConfig from "./adminRouteConfig.ts";
import {VerifyToken} from "../../../shared/middlewares/verifyTokens.ts";

class AdminRoute {
    private readonly router: Router;
    private readonly adminRouteConfig: AdminRouteConfig;

    constructor() {
        this.router = Router();
        this.adminRouteConfig = new AdminRouteConfig(
            this.router,
            new AdminController(),
            new AdminValidation()
        );

        this.publicRoutes();
        this.protectedRoutes();
    }

    private publicRoutes() {
        this.adminRouteConfig.loginRoute();
    }

    private protectedRoutes(): void {
        this.router.use(
            VerifyToken.verifyBrowserToken(),
        );
        this.adminRouteConfig.createRoute();
        this.adminRouteConfig.getProfileRoute();
        this.adminRouteConfig.getAllRoute();
        this.adminRouteConfig.updateRoute();
        this.adminRouteConfig.deleteRoute();
        this.adminRouteConfig.blockRoute();
        this.adminRouteConfig.activateRoute();
        this.adminRouteConfig.resetPasswordRoute();

    }

    returnRoute(): Router {
        return this.router;
    }
}

export default new AdminRoute().returnRoute();