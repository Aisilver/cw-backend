import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { PARENT_RF_getKids } from "./route-functions/get-kids.r-func.js";
import { PARENT_RF_registerChild } from "./route-functions/register-child.r-func.js";

class ParentRouteController extends RouteController {
    protected routeBaseUri: string = "parent";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/register-child").post(PARENT_RF_registerChild)

        this.Router.route("/get-kids").get(PARENT_RF_getKids)
    }
}

export const _ParentRouteController = new ParentRouteController("ParentRouteController", {useJwtMiddleware: true})