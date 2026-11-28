import type { Roles } from "@shared/common/roles-type.js";
import { ObjectId, type InsertOneResult } from "mongodb";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { config } from "dotenv";
import { API_COOKIES_KEY_CONSTANT } from "../../../../constants/api-cookies-keys.const.js";
import { TIME_CONSTANT } from "../../../../constants/time-in-seconds.const.js";
import type { Response } from "express";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import type { ApiJWTPayload } from "../../../../global-types/jwt-payload.type.js";
import { _AuthControllerCacheService } from "./auth-route-cache.service.js";

config()

const {ENV} = process.env,

{WEEK_MS} = TIME_CONSTANT,

{REFRESH_TOKEN_KEY} = API_COOKIES_KEY_CONSTANT

export class AuthControllerService {
    private jwtConfig = new JWTConfigurator()
    
    private setRefreshTokenIntoResponseCookie (res: Response, refreshToken: string) {
        res.cookie(REFRESH_TOKEN_KEY, refreshToken, 
            {
                httpOnly: true, 
                secure: ENV != 'development',
                sameSite: 'lax',
                maxAge: WEEK_MS
            }
        )
    }

    async setResponseRefeshTokenAndGetAccessToken (res: Response, payload: ApiJWTPayload) {
        const {userId, accountId} = payload,
        
        newAccessToken = this.jwtConfig.generateAccessToken({userId, accountId}),
    
        newRefreshToken = this.jwtConfig.generateRefreshToken({userId, accountId})
    
        await _AuthControllerCacheService.REFRESH__TOKENS.delete(userId)

        await _AuthControllerCacheService.REFRESH__TOKENS.set(newRefreshToken, userId)

        this.setRefreshTokenIntoResponseCookie(res, newRefreshToken)

        return newAccessToken
    }

    async userRoleAssignment (accountId: ObjectId, role: Roles) {
        let insertResult!: InsertOneResult

        switch(role as Roles) {
            case "parent": insertResult = await _CollectionsManager.collection("parents").insertOne({accountId: accountId})
                break
            case "student": insertResult = await _CollectionsManager.collection("students").insertOne({accountId: accountId})
                break
            case "teacher": insertResult = await _CollectionsManager.collection("teachers").insertOne({accountId: accountId})
                break
        }

        const {insertedId: insertedRoleId} = insertResult

        const {matchedCount, modifiedCount} = await _CollectionsManager.collection("accounts").updateOne(
            {_id: new ObjectId(accountId)},

            {$set: {
                studentId: role == "student" ? insertedRoleId : undefined,

                parentId: role == "parent" ? insertedRoleId : undefined,
                
                teacherId: role == "teacher" ? insertedRoleId : undefined
            }}
        )

        if(!matchedCount || !modifiedCount) throw Error("Failed to update account")
    }
}