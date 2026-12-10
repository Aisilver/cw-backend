import { ObjectId } from "mongodb"
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js"
import { _MediaRouteControllerCachemanager } from "../../media-route-controller/services/media-route-cache-manager.service.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"
import type { Product } from "@shared/entities/product.entity.js"
import type { LessosnImageEventManagerParam } from "./lesson-image-save-handler.ev-func.js"
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js"
import type { MediaEntity, ProductEntity } from "../../../../global-types/mongo-entity.types.js"

export async function LESSON_EVF_lessonImageUpdateHandler (param: LessosnImageEventManagerParam) {
    const mongoHelper = new MongoHelper(),
    
    {lessonId, fileRef} = param,
    
    filehandler = new FileHandler(), 
    
    lesson: Partial<Product> = await _CollectionsManager.collection("lessons") .findOne(
        mongoHelper.MatchBuilder<ProductEntity>({
            _id: new ObjectId(lessonId)
        }), {
            projection: mongoHelper.ProjectionBuilder<ProductEntity>({_id: 1})
        }
    )

    if(!lesson) throw Error("failed to delete previous image cause lesson could not be found")
    
    const {productImgId} = lesson,

    media = await _CollectionsManager.collection("medias").findOne(
        mongoHelper.MatchBuilder<MediaEntity>({
            _id: new ObjectId(productImgId)
        })
    )

    if(media)  {
        await filehandler.deleteFileInServerAndDB(media)
    }

    const newMediaId = await filehandler.moveToUploadAndStoreInDB(fileRef),

    {matchedCount, modifiedCount} = await _CollectionsManager.collection("lessons").updateOne(
        mongoHelper.MatchBuilder<ProductEntity>({
            _id: new ObjectId(lessonId)
        }), {
            $set: mongoHelper.MatchBuilder<ProductEntity>({
                productImgId: newMediaId
            })
        }
    )

    if(!matchedCount && !modifiedCount) throw Error("Failed to update lesson image")
}