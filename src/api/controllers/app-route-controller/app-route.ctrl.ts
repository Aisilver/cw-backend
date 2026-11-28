import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ApiSuccessResponse } from "../../functions/api-response.func.js";
import { APP_RF_getAppSettings } from "./route-funcs/get-app-settings.r-func.js";

class AppRouteController extends RouteController {
    protected routeBaseUri: string = "app";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/ping").get((req, res) => res.json(ApiSuccessResponse("pong")))

        this.Router.route("/settings").get(APP_RF_getAppSettings)
    }
}

export const _AppRouteController = new AppRouteController("AppRouteController")