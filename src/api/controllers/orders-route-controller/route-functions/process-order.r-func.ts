import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import { _OrdersRouteCTRLEventsService } from "../services/orders-route-ctrl-events.service.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { OrderEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId } from "mongodb";

export async function ORDERS_RF_processOrder (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        {error, value: orderId} = Joi.string().required().validate(req.params['orderId'])

        if(error) throw error

        const {modifiedCount} = await _CollectionsManager.collection("orders").updateOne(
            mongoHelper.MatchBuilder<OrderEntity>({_id: new ObjectId(orderId)}),
            {
                $set: mongoHelper.UpdateBuilder<OrderEntity>({status: "processing"})
            }
        )

        if(!modifiedCount) throw Error("failed to start order process")

        _OrdersRouteCTRLEventsService.triggerProcessOrderEvent({orderId})

        res.json(ApiSuccessResponse())
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}