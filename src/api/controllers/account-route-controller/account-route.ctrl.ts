import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ACCT_RF_getAccount } from "./route-functions/get-account.r-func.js";
import { ACCT_RF_getAccounts } from "./route-functions/get-accounts.r-func.js";

class AccountRouteController extends RouteController {
    protected routeBaseUri: string = "acct";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/:accountId").get(ACCT_RF_getAccount)

        this.Router.route("/").get(ACCT_RF_getAccounts)
    }
}

export const _AccountRouteController = new AccountRouteController("AccountRouteController")