import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import type { GetLessonQueryMap } from "@shared/routes/lesson-route/common/get-lesson-query-map.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { MediaEntity, ProductEntity } from "../../../../global-types/mongo-entity.types.js";

export async function LESSON_RF_getlessons (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(), 
        
        {
            keyword
        } = (req.query as Partial<GetLessonQueryMap>)

        const lessons = await _CollectionsManager.collection("lessons").aggregate([
            {
                $match: mongoHelper.MatchBuilder<ProductEntity>( keyword?.trim() ? 
                    
                    {name: {$regex: keyword.trim(), $options: "i"}} :
                    
                    {}
                )
            }, {
                $lookup: mongoHelper.LookUpBuilder<ProductEntity, MediaEntity>({
                    from: "medias",
                    localField: "productImgId",
                    foreignField: "_id",
                    as: "productImg"
                })
            }, {
                $unwind: mongoHelper.UnwindBuilder<ProductEntity>("productImg")
            }
        ]).toArray()

        res.json(ApiSuccessResponse(lessons))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}