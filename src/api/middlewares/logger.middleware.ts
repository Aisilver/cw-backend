import type { NextFunction, Request, Response } from "express";
import { Logger } from "../../classes/logger/logger.class.js";

const logger = new Logger('HTTTP_REQUEST_LOGGER')

export function LoggerMiddleware (req: Request, res: Response, next: NextFunction) {
    logger.log(`${req.method} - ${req.originalUrl}`)

    next()
}