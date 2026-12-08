import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { SEARCH_RF_searchProducts } from "./route-functions/big-search.r-func.js";

class SearchRouteController extends RouteController {
    protected routeBaseUri: string = "search";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/:keyword").get(SEARCH_RF_searchProducts)
    }
    
}

export const _SearchRouteController = new SearchRouteController("SearchRouteController", {useJwtMiddleware: true})