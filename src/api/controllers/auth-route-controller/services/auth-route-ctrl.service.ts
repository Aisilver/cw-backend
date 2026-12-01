import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { config } from "dotenv";
import { API_COOKIES_KEY_CONSTANT } from "../../../../constants/api-cookies-keys.const.js";
import { TIME_CONSTANT } from "../../../../constants/time-in-seconds.const.js";
import type { Response } from "express";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import type { ApiJWTPayload } from "../../../../global-types/jwt-payload.type.js";
import { _AuthControllerCacheService } from "./auth-route-cache.service.js";
import type { Admin, Document } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { Account } from "@shared/entities/account.entity.js";
import type { Media } from "@shared/entities/media.entity.js";
import type { User } from "@shared/entities/user.entity.js";
import type { Enrollment } from "@shared/entities/enrolment.entity.js";
import type { Student } from "@shared/entities/student.entity.js";
import type { Parent } from "@shared/entities/parent.entity.js";
import type { Teacher } from "@shared/entities/teacher.entity.js";

config()

const {ENV} = process.env,

{WEEK_MS} = TIME_CONSTANT,

{REFRESH_TOKEN_KEY} = API_COOKIES_KEY_CONSTANT

export class AuthControllerService {
    private jwtConfig = new JWTConfigurator()

    private mongoHelper = new MongoHelper()
    
    private setRefreshTokenIntoResponseCookie (res: Response, refreshToken: string) {
        res.cookie(REFRESH_TOKEN_KEY, refreshToken, 
            {
                httpOnly: true, 
                secure: ENV == 'production',
                sameSite: ENV == "production" ? "none" : "lax",
                maxAge: WEEK_MS
            }
        )
    }

    setResponseRefeshTokenAndGetAccessToken (res: Response, payload: ApiJWTPayload) {
        const {userId} = payload,
        
        newAccessToken = this.jwtConfig.generateAccessToken(payload),
    
        newRefreshToken = this.jwtConfig.generateRefreshToken(payload)
    
        _AuthControllerCacheService.REFRESH_TOKENS.delete(userId)

        _AuthControllerCacheService.REFRESH_TOKENS.set(newRefreshToken, userId)

        this.setRefreshTokenIntoResponseCookie(res, newRefreshToken)

        return newAccessToken
    }

    AccountSignInDocumentPipeline (): Document[] {
        return [
            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, User>({
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                })
            },

            {$unwind: this.mongoHelper.UnwindBuilder<Account>("user")},

            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, Media>({
                    from: "medias",
                    localField: "profileImgId",
                    foreignField: "_id",
                    as: "profileImg"
                })
            },

            {$unwind: this.mongoHelper.UnwindBuilder<Account>("profileImg")},

            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, Student>({
                    from: "students",
                    localField: "studentId",
                    foreignField: "_id",
                    as: "student"
                })
            },

            {$unwind: this.mongoHelper.UnwindBuilder<Account>("student")},

            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, Parent>({
                    from: "parents",
                    localField: "parentId",
                    foreignField: "_id",
                    as: "parent"
                })
            },

            {$unwind: this.mongoHelper.UnwindBuilder<Account>("parent")},

            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, Teacher>({
                    from: "teachers",
                    localField: "teacherId",
                    foreignField: "_id",
                    as: "teacher"
                })
            },

            {$unwind: this.mongoHelper.UnwindBuilder<Account>("teacher")},

            {
                $lookup: this.mongoHelper.LookUpBuilder<Account, Admin>({
                    from: "admins",
                    localField: "adminId",
                    foreignField: "_id",
                    as: "admin"
                })
            },

            {$unwind: this.mongoHelper.UnwindBuilder<Account>("admin")}
        ]
    }
}