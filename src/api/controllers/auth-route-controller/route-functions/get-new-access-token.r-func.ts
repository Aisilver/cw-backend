import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { API_COOKIES_KEY_CONSTANT } from "../../../../constants/api-cookies-keys.const.js";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";

const {REFRESH_TOKEN_KEY} = API_COOKIES_KEY_CONSTANT

export async function AUTH_RF_getNewAccessToken (req: Request, res: Response) {
    try {
        const jwtConfig = new JWTConfigurator(),
        
        refreshToken = req.cookies[REFRESH_TOKEN_KEY]

        if(!refreshToken) throw Error("refresh token cannot be found")

        const payload = await jwtConfig.verifyToken(refreshToken, "refresh")

        res.json(ApiSuccessResponse(jwtConfig.generateAccessToken(payload)))

    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }
}