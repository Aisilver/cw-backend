import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import type { GetLessonQueryMap } from "@shared/routes/lesson-route/common/get-lesson-query-map.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { ProductEntity } from "../../../../global-types/mongo-entity.types.js";
import type { Document } from "mongodb";
import { _LessonsRouteControllerService } from "../services/lessons-route-ctrl.service.js";

export async function LESSON_RF_getlessons (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(), 
        
        { keyword } = req.query as GetLessonQueryMap
        
        let pipeline: Document[] = [
            {
                $match: keyword?.trim() ? 
                    
                    mongoHelper.MatchBuilder<ProductEntity>({name: {$regex: keyword.trim(), $options: "i"}}) : 
                    
                    {}
            }
        ]

        pipeline = [...pipeline, ..._LessonsRouteControllerService.lessonLookupOperationsPipeline(req.query), {$sort: {createdAt: -1}}]

        const lessons = await _CollectionsManager.collection("lessons")
            .aggregate(pipeline)
            .toArray()

        res.json(ApiSuccessResponse(lessons))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}