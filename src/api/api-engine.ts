import cors from "cors";
import express from "express"
import cookieParser from 'cookie-parser'
import { CarrierEngine } from "../abs-classes/carrier-engine/carrier-engine.class.js";
import { _MainServerService } from "../services/server.service.js";
import { _AppRouteController } from "./controllers/app-route-controller/app-route.ctrl.js";
import { _AuthenticationRouteController } from "./controllers/auth-route-controller/auth-route.ctrl.js";
import { _MediaRouteController } from "./controllers/media-route-controller/media-route.ctrl.js";
import { _SearchRouteController } from "./controllers/search-route-controller/search-route.ctrl.js";
import { _LessonRouteController } from "./controllers/lesson-route-controller/lesson-route.ctrl.js";
import { _AccountRouteController } from "./controllers/account-route-controller/account-route.ctrl.js";
import { _EnrollmentRouteController } from "./controllers/enrollment-route-controller/enrollment-route-ctrl.js";
import { _AnalyticsRouteController } from "./controllers/analytics-route-controller/analytics-route.ctrl.js";
import { _OrdersRouteCOntroller } from "./controllers/orders-route-controller/orders-route.ctrl.js";
import { _AdminRouteController } from "./controllers/admin-route-controller/admin-route.ctrl.js";
import { _ParentRouteController } from "./controllers/parent-route-controller/parent-route.ctrl.js";


class ApiCarrierEngine extends CarrierEngine {
    BeforeInit(): Promise<void> | void {
        this.implementPrimaryMiddlewares()

        this.injectEngine(_AppRouteController)

        this.injectEngine(_AuthenticationRouteController)

        this.injectEngine(_MediaRouteController)

        this.injectEngine(_SearchRouteController)

        this.injectEngine(_LessonRouteController)

        this.injectEngine(_AccountRouteController)

        this.injectEngine(_EnrollmentRouteController)

        this.injectEngine(_OrdersRouteCOntroller)

        this.injectEngine(_AnalyticsRouteController)

        this.injectEngine(_AdminRouteController)

        this.injectEngine(_ParentRouteController)
    }

    private implementPrimaryMiddlewares () {
        const {PRIMARY_FRONTEND_URL} = _MainServerService

        //CORS

        this.app.use(cors({
            origin: [PRIMARY_FRONTEND_URL],
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            exposedHeaders: "x-encrypted-data",
            credentials: true
        }))

        // OTHER MIDDLEWARES

        this.app.use(express.json())

        this.app.use(cookieParser())
    }
}

export const _ApiCarrierEngine = new ApiCarrierEngine("ApiCarrier")