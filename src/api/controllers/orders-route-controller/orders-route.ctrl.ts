import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ORDERS_RF_createOrder } from "./route-functions/create-order.r-func.js";
import { ORDERS_RF_getMyOrders } from "./route-functions/get-my-orders.r-func.js";
import { ORDERS_RF_getOrder } from "./route-functions/get-order.r-func.js";
import { ORDERS_RF_getOrders } from "./route-functions/get-orders.r-func.js";
import { ORDERS_RF_processOrder } from "./route-functions/process-order.r-func.js";

class OrdersRouteCOntroller extends RouteController {
    protected routeBaseUri: string = "orders";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/").get(ORDERS_RF_getOrders)

        this.Router.route("/").post(ORDERS_RF_createOrder)

        this.Router.route("/:orderId").get(ORDERS_RF_getOrder)

        this.Router.route("/my-orders/:accountId").get(ORDERS_RF_getMyOrders)

        this.Router.route("/process-order/:orderId").put(ORDERS_RF_processOrder)
    }
}

export const _OrdersRouteCOntroller = new OrdersRouteCOntroller("OrdersRouteCOntroller", {useJwtMiddleware: true})