import type { Request, Response } from "express";
import { FileHandler } from "../../../../classes/file-handler/file-handler.class.js";
import path from "path";
import Joi from "joi";

const fileHandler = new FileHandler()

export async function MEDIA_RF_getMedia (req: Request, res: Response) {
    try {
        const {error, value: filename} = Joi.string().required().validate(req.params['filename'])

        if(error) throw error

        const pathToFile = path.resolve(fileHandler.UploadFolderName, filename)

        console.log(pathToFile)

        res.sendFile(pathToFile)
    } catch (error: any) {
        res.status(404).send(error.message)
    }
}