import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _LESSON_ENTITY_VALIDATOR } from "../../../../database/entity-validators/lesson-entity.validator.js";
import type { LessonCreationRequestPayload } from "@shared/routes/lesson-route/lesson-creation-request-payload.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { ObjectId } from "mongodb";
import type { Product } from "@shared/entities/product.entity.js";
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js";
import { _LessonRouteCTRLEventservice } from "../services/lesson-route-ctrl-events.service.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { ProductEntity } from "../../../../global-types/mongo-entity.types.js";

const mongoHelper = new MongoHelper()

export async function LESSON_RF_updateLesson (req: Request, res: Response) {
    try {
        const {error: lessonIdValError, value: lessonId} = IdValidator(req.params['lessonId'])

        if(lessonIdValError) throw Error(`Id error: '${lessonIdValError.message}'`)

        const {error: payloadValError, value: payload} = Joi.object<LessonCreationRequestPayload>({
            lesson: _LESSON_ENTITY_VALIDATOR.SchemaObject.required(),

            imageRef: Joi.string().optional()

        }).validate(req.body)

        if(payloadValError) throw Error(`Payload error: '${payloadValError.message}`)

        const {lesson, imageRef} = (payload as LessonCreationRequestPayload),
        
        {matchedCount, modifiedCount} = await _CollectionsManager.collection("lessons").updateOne(
            mongoHelper.MatchBuilder<ProductEntity>({_id: new ObjectId(lessonId)}),

            {
                $set: {
                    ...lesson
                }
            }
        )

        if(!matchedCount || (!imageRef && !modifiedCount)) throw Error("lesson could not be updated")

        if(imageRef) {
            _LessonRouteCTRLEventservice.triggerLessonImageUpdateEvent({fileRef: imageRef, lessonId: new ObjectId(lessonId)})
        }

        res.json(ApiSuccessResponse())

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}