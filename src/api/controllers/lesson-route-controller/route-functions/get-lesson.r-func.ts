import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { ObjectId, type Document } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { ProductEntity } from "../../../../global-types/mongo-entity.types.js";
import { _LessonsRouteControllerService } from "../services/lessons-route-ctrl.service.js";

export async function LESSON_RF_getLesson (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(), 
        
        {error, value: lessonId} = IdValidator(req.params['lessonId'])

        if(error) throw error

        let opertion: Document [] = [
            {
                $match: mongoHelper.MatchBuilder<ProductEntity>({
                    _id: new ObjectId(lessonId)
                })
            }
        ]

        opertion = [...opertion, ..._LessonsRouteControllerService.lessonLookupOperationsPipeline(req.query)]

        const lesson = await _CollectionsManager.collection("lessons")
            .aggregate(opertion)
            .next()

        res.json(ApiSuccessResponse(lesson))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}