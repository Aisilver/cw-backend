import type { Request, Response } from "express"
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js"
import { IdValidator } from "../../../functions/id-validator.func.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js"
import { _MainServerService } from "../../../../services/server.service.js"
import { ObjectId } from "mongodb"
import type { TeacherLessonEntity } from "../../../../global-types/mongo-entity.types.js"

export async function LESSON_FR_teachLesson (req: Request, res: Response) {
    try {
        const jwtConfig = new JWTConfigurator(),  

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService,

        {accountId} = jwtConfig.getRequestJwtPayloadExtractor(req),
        
        {error, value: lessonId} = IdValidator(req.params['lessonId']),

        acct = CACHED_ONLINE_ACCOUNTS.find(in_cache_acct => String(in_cache_acct._id) == accountId)

        if(error) throw error 

        if(!acct) throw Error("account is not authenticated")

        const newTLesson: Partial<TeacherLessonEntity> = {
            productId: new ObjectId(lessonId), 
            teacherId: new ObjectId(acct.teacherId),
            createdAt: new Date()
        }, 
        
        // updating db
        {insertedId} = await _CollectionsManager.collection("teacherLessons").insertOne(newTLesson)

        newTLesson._id = insertedId

        acct.myLessons?.push(newTLesson)

        //updating cache
        CACHED_ONLINE_ACCOUNTS.findAndReplace(acct_in_cache => String(acct_in_cache._id ) == accountId, acct)

        res.json(ApiSuccessResponse(newTLesson))

    } catch (error) {
        res.json(ApiFailureResponse(error))
    }
}