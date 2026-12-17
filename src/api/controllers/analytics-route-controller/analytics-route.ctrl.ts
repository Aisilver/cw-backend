import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ANALYTICS_TRIGGER_SUBSCRITION } from "../../../subscritions/analytics-trigger.sub.js";
import type { Analytics } from "@shared/entities/analytics.entity.js";
import { _CollectionsManager } from "../../../database/classes/collections-manager.class.js";
import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../functions/api-response.func.js";
import { MongoHelper } from "../../../classes/mongo-helper/mongo-helper.class.js";
import type { OrderEntity } from "../../../global-types/mongo-entity.types.js";

class AnalyticsRouteController extends RouteController {
    protected routeBaseUri: string = "analytics";

    private AnalyticsData!: Analytics

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/").get((req, res) => this.onRequest(req, res))   
    }

    protected async BeforeRouteControllerInit(): Promise<void> {
        await this.runAnalytics()
    }

    protected AfterRouteControllerInit(): Promise<void> | void {
        ANALYTICS_TRIGGER_SUBSCRITION.subscribe(() => this.runAnalytics())
    }

    onRequest(req: Request, res: Response) {
        try {
            res.json(ApiSuccessResponse(this.AnalyticsData))
        } catch (error: any) {
            res.json(ApiFailureResponse(error))
        }
    }

    async runAnalytics () {
        const mongoHelper = new MongoHelper(),
        
        analytics: Analytics = {
            totalLessons: 0,
            totalOrders: 0,
            totalRevenue: 0,
            totalUsers: 0
        }

        analytics.totalLessons = (await _CollectionsManager.collection("lessons")
            .find({}, {projection: {_id: 1}}).toArray()).length

        analytics.totalUsers = 
            (await _CollectionsManager.collection("accounts").find({}, {projection: {_id: 1}}).toArray()).length
        
        const totalOrders: {total: number} [] = await _CollectionsManager.collection("orders")
            
            .find({}, {projection: mongoHelper.ProjectionBuilder<OrderEntity>({total: 1, _id: 1})})
            
            .toArray()

        analytics.totalOrders = totalOrders.length

        analytics.totalRevenue = totalOrders.map(ord => ord.total).reduce((prev, current) => prev + current, 0)

        this.AnalyticsData = analytics
    }
}

export const _AnalyticsRouteController = new AnalyticsRouteController("analytics")