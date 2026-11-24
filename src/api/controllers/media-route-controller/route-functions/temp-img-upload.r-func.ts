import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js";
import { _MediaRouteControllerCachemanager } from "../services/media-route-cache-manager.service.js";
import { _MediaRouteControllerJobsManager } from "../services/media-route-jobs-manger.service.js";
import { addHours } from "date-fns";
import { randomUUID } from "node:crypto";
import type { TempFileUploadResponseData } from "@shared/routes/media-route/temp-file-upload-response.js";


export async function MEDIA_RF_tempFileUpload (req: Request, res: Response) {
    try {
        const handler = new FileHandler(),

        {file} = req,

        {TEMP_FILES_META} = _MediaRouteControllerCachemanager,

        {DELETE_TEMP_FILE} = _MediaRouteControllerJobsManager

        if(!file) throw Error("file cannot be found")

        //Save file to temp folder
        const tempFileName = await handler.saveFileToTemp(file),

        [fileName, ext] = tempFileName.split("."),

        {size} = file,

        fileRef = randomUUID()

        //Cache file name with ref
        await TEMP_FILES_META.set({name: String(fileName), size, ext: String(ext) as any}, fileRef)

        // Set Job to delete temp file after an hour
        DELETE_TEMP_FILE.addTaskWithSameDynamicKeyAndJobParam(tempFileName, addHours(new Date(), 1))

        res.json(ApiSuccessResponse<TempFileUploadResponseData>({fileRef}))

    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }
}