import type { Request, Response } from "express";
import { ApiFailureResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import { IdValidator } from "../../../functions/id-validator.func.js";
import { _LESSON_ENTITY_VALIDATOR } from "../../../../database/entity-validators/lesson-entity.validator.js";
import type { LessonCreationRequestPayload } from "@shared/routes/lesson-route/lesson-creation-request-payload.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { ObjectId } from "mongodb";
import type { Product } from "@shared/entities/product.entity.js";
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js";
import { _LessonRouteCTRLEventservice } from "../services/lesson-route-ctrl-events.service.js";

export async function LESSON_RF_updateLesson (req: Request, res: Response) {
    try {
        const {error: lessonIdValError, value: lessonId} = IdValidator(req.params['lessonId'])

        if(lessonIdValError) throw Error(`Id error: '${lessonIdValError.message}'`)

        const {error: payloadValError, value: payload} = Joi.object<LessonCreationRequestPayload>({
            lesson: _LESSON_ENTITY_VALIDATOR.SchemaObject.required(),

            imageRef: Joi.string().optional()

        }).validate(req.body)

        if(payloadValError) throw Error(`Payload error: '${payloadValError.message}`)

        await DeletePreviousImage(lessonId)

        const {lesson, imageRef} = (payload as LessonCreationRequestPayload),
        
        {matchedCount, modifiedCount} = await _CollectionsManager.collection("lessons").updateOne(
            {_id: new ObjectId(lessonId)},

            {
                $set: {
                    ...lesson
                }
            }
        )

        if(imageRef)
            _LessonRouteCTRLEventservice.triggerLessonImageSaveEvent({fileRef: imageRef, lessonId: new ObjectId(lessonId)})

        if(!matchedCount || !modifiedCount) throw Error("lesson could not be updated")

        

    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }
}

async function DeletePreviousImage(lessonId: string) {
    const filehandler = new FileHandler(), 
    
    lesson: Partial<Product> = await _CollectionsManager.collection("lessons")
    
    .findOne({_id: new ObjectId(lessonId)}, {projection: {productImgId: 1}})

    if(!lesson) throw Error("lesson could not be found")
    
    const {productImgId} = lesson,

    media = await _CollectionsManager.collection("medias").findOne({_id: new ObjectId(productImgId)})

    if(media)
        await filehandler.deleteFileInServerAndDB(media)
}