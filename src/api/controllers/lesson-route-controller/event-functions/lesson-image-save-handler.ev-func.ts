import { ObjectId } from "mongodb"
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js"
import { _MediaRouteControllerCachemanager } from "../../media-route-controller/services/media-route-cache-manager.service.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"

export type LessosnImageEventManagerParam = {
    lessonId: ObjectId,
    fileRef: string
}

export async function LESSON_EVF_lessonImageSaveHandler (param: LessosnImageEventManagerParam) {
    const fileHandler = new FileHandler(),
    
    {lessonId, fileRef} = param

    const mediaId = await fileHandler.moveToUploadAndStoreInDB(fileRef)

    const {modifiedCount} = await _CollectionsManager.collection("lessons").updateOne(
        {_id: new ObjectId(lessonId)},

        {$set: {
            productImgId: new ObjectId(mediaId)
        }}
    )

    if(!modifiedCount) throw Error("Failed to link profile media to user account")
}