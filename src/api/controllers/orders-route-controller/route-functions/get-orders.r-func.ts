import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { AccountEntity, EnrollmentEntity, OrderEntity } from "../../../../global-types/mongo-entity.types.js";

export async function ORDERS_RF_getOrders(req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),

        orders = await _CollectionsManager.collection("orders").aggregate([
            {
                $lookup: mongoHelper.LookUpBuilder<OrderEntity, AccountEntity>({
                    from: "accounts",
                    localField: "accountId",
                    foreignField: "_id",
                    as: "account"
                })
            },

            {$unwind: mongoHelper.UnwindBuilder<OrderEntity>("account")},

            {
                $lookup: mongoHelper.LookUpBuilder<OrderEntity, EnrollmentEntity>({
                    from: "enrollments",
                    localField: "_id",
                    foreignField: "orderId",
                    as: "enrollments"
                })
            }
        ]).toArray()

        res.json(ApiSuccessResponse(orders))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}