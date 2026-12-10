import type { Request, Response } from "express";
import Joi from "joi";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { ProductEntity } from "../../../../global-types/mongo-entity.types.js";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import type { ItExists } from "@shared/common/it-exists.js";

export async function LESSON_RF_verifyLessonName (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(), 
        
        {error, value: lessonName} = Joi.string().required().validate(req.params['lessonName'])

        if(error) throw error

        const foundLessoun = await _CollectionsManager.collection("lessons").findOne(
            mongoHelper.MatchBuilder<ProductEntity>({
                name: lessonName
            }),

            {
                projection: mongoHelper.ProjectionBuilder<ProductEntity>({_id: 1})
            }
        )

        res.json(ApiSuccessResponse<ItExists>({exists: !foundLessoun != true}))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}