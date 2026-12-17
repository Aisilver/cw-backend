import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { TeacherLessonEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId } from "mongodb";

export async function LESSON_RF_getMyTeacherLessons (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        {error, value: teacherId} = IdValidator(req.params['teacherId'])

        if(error) throw error

        const t_lessons = await _CollectionsManager.collection("teacherLessons").find(
            mongoHelper.MatchBuilder<TeacherLessonEntity>({teacherId: new ObjectId(teacherId)})
        ).toArray()

        res.json(ApiSuccessResponse(t_lessons))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}