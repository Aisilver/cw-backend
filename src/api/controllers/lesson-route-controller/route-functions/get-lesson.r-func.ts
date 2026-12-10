import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { ObjectId } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { MediaEntity, ProductEntity } from "../../../../global-types/mongo-entity.types.js";

export async function LESSON_RF_getLesson (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(), 
        
        {error, value: lessonId} = IdValidator(req.params['lessonId'])

        if(error) throw error

        const lesson = await _CollectionsManager.collection("lessons").aggregate([
            {
                $match: mongoHelper.MatchBuilder<ProductEntity>({
                    _id: new ObjectId(lessonId)
                })
            },

            {
                $lookup: mongoHelper.LookUpBuilder<ProductEntity, MediaEntity>({
                    from: "medias",
                    localField: "productImgId",
                    foreignField: "_id",
                    as: "productImg"
                })
            },

            {
                $unwind: mongoHelper.UnwindBuilder<ProductEntity>("productImg")
            }
        ]).next()

        res.json(ApiSuccessResponse(lesson))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}