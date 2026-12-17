import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ACCT_RF_getAccountByRelation } from "./route-functions/get-account-by-relation.r-func.js";
import { ACCT_RF_getAccount } from "./route-functions/get-account.r-func.js";
import { ACCT_RF_getUsers } from "./route-functions/get-users.r-func.js";

class AccountRouteController extends RouteController {
    protected routeBaseUri: string = "acct";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/get-users").get(ACCT_RF_getUsers)

        this.Router.route("/by-relation").get(ACCT_RF_getAccountByRelation)

        this.Router.route("/:accountId").get(ACCT_RF_getAccount)
    }
}

export const _AccountRouteController = new AccountRouteController("AccountRouteController")