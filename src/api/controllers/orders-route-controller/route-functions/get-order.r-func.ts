import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { OrderEntity, AccountEntity, EnrollmentEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId } from "mongodb";

export async function ORDERS_RF_getOrder(req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        {error, value: orderId} = IdValidator(req.params['orderId'])

        if(error) throw error

        const order = await _CollectionsManager.collection("orders").aggregate([
            {
                $match: mongoHelper.MatchBuilder<OrderEntity>({
                    _id: new ObjectId(orderId)
                })
            },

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
        ]).next()

        res.json(ApiSuccessResponse(order))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}