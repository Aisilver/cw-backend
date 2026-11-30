import type { Response } from "express";
import type { JwtPayload } from "jsonwebtoken";
import type { ApiJWTPayload } from "../../global-types/jwt-payload.type.js";

export function JWTPayloadExtractor (res: Response): JwtPayload {
    //@ts-ignore
    if(!res.jwt_payload) throw Error("Authurization pauload cannot be found") 

    //@ts-ignore
    return res.jwt_payload as ApiJWTPayload
}