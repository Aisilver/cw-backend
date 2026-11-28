import type { NextFunction, Request, Response } from "express";
import { API_HEADERS_KEY_CONSTANT } from "../../constants/api-headers-keys.const.js";
import { ApiFailureResponse } from "../functions/api-response.func.js";
import { JWTConfigurator } from "../../classes/jwt-configurator/jwt-configurator.class.js";

const {ACCESS_TOKEN_KEY} = API_HEADERS_KEY_CONSTANT

export function JWTMiddleWareHandler (req: Request, res: Response, next: NextFunction) {
    try {
        const jwtConfig = new JWTConfigurator(), 
        
        reqAccessToken = req.get(ACCESS_TOKEN_KEY)

        if(!reqAccessToken) throw Error("authurization header was not found")

        const token = reqAccessToken.split(" ")[1]
        
        jwtConfig.verifyToken(String(token), "access")

        .then(payload => {
            //@ts-ignore
            res.jwt_payload = payload

            next()
        })

        .catch(() => res.status(403).json(ApiFailureResponse("", "ACCESS_TOKEN_EXPIRED")))
        
    } catch (error: any) {
        res.status(401).json(ApiFailureResponse(error.message))
    }
}