import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { AUTH_RF_login } from "./route-functions/login.r-func.js";
import { AUTH_createAccount } from "./route-functions/create-account.r-func.js";
import { AUTH_RF_verifyUsername } from "./route-functions/verify-username.r-func.js";
import { AUTH_RF_getNewAccessToken } from "./route-functions/get-new-access-token.r-func.js";
import { AUTH_RF_initializeUser } from "./route-functions/init-user.r-func.js";
import { AUTH_RF_logout } from "./route-functions/logout.r-func.js";
import { JWTMiddleWareHandler } from "../../middlewares/jwt.middleware.js";
import { AUTH_RF_verifyPhoneNumber } from "./route-functions/verify-phone-number.r-func.js";

class AuthenticationRouteController extends RouteController {
    protected routeBaseUri: string = "auth";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/verify-username/:username").get(AUTH_RF_verifyUsername)

        this.Router.route("/verify-phoneNumber/:phoneNumber").get(AUTH_RF_verifyPhoneNumber)

        this.Router.route("/create-account").post(AUTH_createAccount)

        this.Router.route("/login").post(AUTH_RF_login)

        this.Router.route("/init-user").get(AUTH_RF_initializeUser)

        this.Router.route("/access-token").get(AUTH_RF_getNewAccessToken)

        this.Router.route("/logout").get(JWTMiddleWareHandler, AUTH_RF_logout)
    }
}
 
export const _AuthenticationRouteController = new AuthenticationRouteController("AuthRouteController")