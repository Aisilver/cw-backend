import { config } from "dotenv"
import jwt from "jsonwebtoken"
import type { ApiJWTPayload } from "../../global-types/jwt-payload.type.js"
import type { Request } from "express"

config()

const {ACCESS_TOKEN_SECRET_KEY, REFRESH_TOKEN_SECRET_KEY} = process.env

export class JWTConfigurator {

    setPayloadIntoRequest(req: Request, payload: ApiJWTPayload) {
        //@ts-ignore
        req.jwt_payload = payload
    }

    getRequestJwtPayloadExtractor (req: Request) {
        //@ts-ignore
        const payload = req.jwt_payload

        if(!payload) throw Error("Authurization payload cannot be found") 
        
        return payload as ApiJWTPayload
    }

    verifyToken (token: string, type: "refresh" | "access" = "access") {
        return new Promise<ApiJWTPayload>((res, rej) => {
            const secret = type == 'access' ? ACCESS_TOKEN_SECRET_KEY : REFRESH_TOKEN_SECRET_KEY

            jwt.verify(token, secret, (err, payload) => {
                if(err) rej(err)

                else res(payload as ApiJWTPayload)
            })
        }) 
    }

    generateAccessToken (payload: ApiJWTPayload) {
        const {accountId, userId} = payload
        
        return jwt.sign({accountId, userId}, ACCESS_TOKEN_SECRET_KEY, {expiresIn: 60 * 60 * 24 * 150})
    }

    generateRefreshToken (payload: ApiJWTPayload) {
        const {accountId, userId} = payload

        return jwt.sign({accountId, userId}, REFRESH_TOKEN_SECRET_KEY, {expiresIn: `7d`})
    }
}