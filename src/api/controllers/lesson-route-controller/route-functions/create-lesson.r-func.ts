import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import type { LessonCreationRequestPayload } from "@shared/routes/lesson-route/lesson-creation-request-payload.type.js";
import { _LESSON_ENTITY_VALIDATOR } from "../../../../database/entity-validators/lesson-entity.validator.js";
import Joi from "joi";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { _LessonRouteCTRLEventservice } from "../services/lesson-route-ctrl-events.service.js";
import { ANALYTICS_TRIGGER_SUBSCRITION } from "../../../../subscritions/analytics-trigger.sub.js";

export async function LESSON_RF_createLesson (req: Request, res: Response) {
    try {
        const {error, value: payload} = Joi.object<LessonCreationRequestPayload>({
            lesson: _LESSON_ENTITY_VALIDATOR.SchemaObject.required(),

            imageRef: Joi.string().optional()

        }).validate(req.body)

        if(error) throw error

        const {lesson, imageRef} = (payload as LessonCreationRequestPayload),
        
        {insertedId: lessonId} = await _CollectionsManager.collection("lessons").insertOne(lesson)

        if(imageRef)
            _LessonRouteCTRLEventservice.triggerLessonImageSaveEvent({fileRef: imageRef, lessonId})

        ANALYTICS_TRIGGER_SUBSCRITION.next()

        res.json(ApiSuccessResponse())

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}