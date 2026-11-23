import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { AUTH_RF_login } from "./route-functions/login.r-func.js";
import { AUTH_createAccount } from "./route-functions/create-account.r-func.js";
import { AUTH_RF_verifyUsername } from "./route-functions/verify-username.r-func.js";

class AuthenticationRouteController extends RouteController {
    protected routeBaseUri: string = "auth";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/verify-username/:username").get(AUTH_RF_verifyUsername)

        this.Router.route("/create-account").post(AUTH_createAccount)

        this.Router.route("/login").post(AUTH_RF_login)
    }
}
 
export const _AuthenticationRouteController = new AuthenticationRouteController("AuthRouteController")