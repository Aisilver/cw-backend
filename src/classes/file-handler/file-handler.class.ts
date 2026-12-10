import fs from "fs"
import { randomUUID } from "node:crypto"; 
import path from "path";
import { _MediaRouteControllerCachemanager } from "../../api/controllers/media-route-controller/services/media-route-cache-manager.service.js";
import { _CollectionsManager } from "../../database/classes/collections-manager.class.js";
import { ObjectId } from "mongodb";
import type { Media } from "@shared/entities/media.entity.js";
import type { MediaEntity } from "../../global-types/mongo-entity.types.js";

export class FileHandler {
    private TempFolderName = "temp"

    UploadFolderName = "upload"
    
    private folderExists (name: string) {
        return fs.existsSync(name)
    }

    private createFolder (name: string) {
        fs.mkdirSync(name)
    }

    // Stores buffer in a temporary folder and returns the new filename
    saveFileToTemp (file: Express.Multer.File) {
        if(!this.folderExists(this.TempFolderName)) this.createFolder(this.TempFolderName)

        return new Promise <string> ((res, rej) => {
            const {originalname, buffer} = file,

            ext = originalname.split(".").at(-1),

            newFileName = `${randomUUID()}.${ext}`

            fs.writeFile(path.join(this.TempFolderName, newFileName), buffer, err => {
                if(err) rej(err)

                else res(newFileName)
            })
        })
    }

    moveToUploadAndStoreInDB = (fileRef: string) => new Promise<ObjectId>((res, rej) => {
        const {TEMP_FILES_META} = _MediaRouteControllerCachemanager,
            
        fileMeta = TEMP_FILES_META.get(fileRef)
    
        if(!fileMeta) return
    
        const {name, ext} = fileMeta,

        filename = `${name}.${ext}`,

        tempFileName = path.join(this.TempFolderName, filename),
        
        newFileName = path.join(this.UploadFolderName, filename)

        if(!this.folderExists(this.UploadFolderName)) this.createFolder(this.UploadFolderName)

        fs.rename(tempFileName, newFileName, async err => {
            if(err) return rej(err)

            const {insertedId} = await _CollectionsManager.collection("medias").insertOne(fileMeta)

            res(insertedId)
        })
    })

    deleteFIle = (folder: "temp" | "upload", filename: string) => new Promise<void>((res, rej) => {
        const pathToFile = path.join(folder, filename)

        if(!this.folderExists(pathToFile)) return

        fs.unlink(pathToFile, err => {
            if(err) res()

            else rej(err)
        })
    })

    async deleteFileInServerAndDB (media: MediaEntity) {
        const {deletedCount} = await _CollectionsManager.collection("medias").deleteOne({_id: new ObjectId(media._id)})

        if(deletedCount < 1) return

        await this.deleteFIle("upload", `${media.name}.${media.ext}`)
    }

    cleanUpTempFolder () {
        fs.rmSync(this.TempFolderName, {force: true, recursive: true})
    }
}