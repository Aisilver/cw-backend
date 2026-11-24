import { ObjectId } from "mongodb"
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js"
import { _MediaRouteControllerCachemanager } from "../../media-route-controller/services/media-route-cache-manager.service.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"

export type ProfileImageEventManagerParam = {
    accountId: ObjectId,
    fileRef: string
}

export async function AUTH_EVF_profileImageHandler (param: ProfileImageEventManagerParam) {
    const fileHandler = new FileHandler(),

    {TEMP_FILES_META} = _MediaRouteControllerCachemanager,
    
    {accountId, fileRef} = param,

    fileMeta = await TEMP_FILES_META.get(fileRef)

    if(!fileMeta) return

    const {name, ext} = fileMeta

    await fileHandler.moveToUpload(`${name}.${ext}`)

    const {insertedId: mediaId} = await _CollectionsManager.collection("medias").insertOne(fileMeta)

    const {modifiedCount} = await _CollectionsManager.collection("accounts").updateOne(
        {_id: new ObjectId(accountId)},

        {$set: {
            profileImgId: mediaId
        }}
    )

    if(!modifiedCount) throw Error("Failed to link profile media to user account")
}