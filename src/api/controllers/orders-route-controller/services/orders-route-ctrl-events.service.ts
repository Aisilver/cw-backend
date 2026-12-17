import { EventHandler } from "../../../../abs-classes/event-handler/event-handler.class.js";
import { ORDERS_EVF_processOrder, type ProcessOrderEventParam } from "../event-functions/process-order.ev-func.js";

class OrdersRouteCTRLEventsService extends EventHandler {
    private readonly PROCESS_ORDER_EVENT_KEY = "process-order-event-key"

    protected ListenAll(): void {
        this.ListenFor(this.PROCESS_ORDER_EVENT_KEY, ORDERS_EVF_processOrder)
    }

    triggerProcessOrderEvent = (param: ProcessOrderEventParam) => this.Trigger(this.PROCESS_ORDER_EVENT_KEY, param)
}

export const _OrdersRouteCTRLEventsService = new OrdersRouteCTRLEventsService("OrdersRouteCTRLEventsService")