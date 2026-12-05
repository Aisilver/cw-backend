import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import { _MainServerService } from "../../../../services/server.service.js";
import { ObjectId } from "mongodb";

const jwtConfig = new JWTConfigurator()

export function AUTH_RF_logout(rep: Request, res: Response) {
    try {
        const {accountId} = jwtConfig.getRequestJwtPayloadExtractor(rep),

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService

        CACHED_ONLINE_ACCOUNTS.findAndPop(cach_acct => String(cach_acct._id) == accountId)

        res.json(ApiSuccessResponse())

    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }
}