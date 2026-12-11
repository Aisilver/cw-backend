import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { EnrollmentEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId } from "mongodb";

export async function ENROLMENT_RF_getLessonAvailablity (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        {error, value: lessonId} = IdValidator(req.params['lessonId'])

        if(error) throw error

        const enrollments = await _CollectionsManager.collection("enrollments").find(
            mongoHelper.MatchBuilder<EnrollmentEntity>({productId: new ObjectId(lessonId)}),

            {
                projection: mongoHelper.ProjectionBuilder<EnrollmentEntity>({_id: 1})
            }
        ).toArray()

        res.json(ApiSuccessResponse(enrollments.length))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}