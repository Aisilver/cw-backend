import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { EnrollmentEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId } from "mongodb";

export async function LESSON_RF_getMyEnrollments (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        {error, value: studentId} = IdValidator(req.params['studentId'])

        if(error) throw error

        const myLessons = await _CollectionsManager.collection("enrollments").find(
            mongoHelper.MatchBuilder<EnrollmentEntity>({studentId: new ObjectId(studentId)})
        ).toArray()

        res.json(ApiSuccessResponse(myLessons))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}