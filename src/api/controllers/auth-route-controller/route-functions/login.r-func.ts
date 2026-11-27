import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import type { SigninCredentials } from "@shared/routes/auth-route/sign-in-cred.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { Account } from "@shared/entities/account.entity.js";
import type { User } from "@shared/entities/user.entity.js";
import type { Media } from "@shared/entities/media.entity.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { AccountEntity, UserEntity } from "../../../../global-types/mongo-entity.types.js";
import type { SigninResponseData } from "@shared/routes/auth-route/sign-in-response-data.type.js";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";


export async function AUTH_RF_login (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        jwtConfig = new JWTConfigurator(),
        
        {error, value: loginCred} = Joi.object<SigninCredentials>({
            username: Joi.string().required(),
            password: Joi.string().required()
        }).validate(req.body)

        if(error) throw error
        
        const {password, username} = (loginCred as SigninCredentials),
        
        foundAccount = await _CollectionsManager.collection("accounts").aggregate([
            {$match: {userName: username}},

            {
                $lookup: mongoHelper.LookUpBuilder<Account, User>({
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "user"
                })
            },

            {$unwind: mongoHelper.UnwindBuilder<Account>("user")},

            {
                $lookup: mongoHelper.LookUpBuilder<Account, Media>({
                    from: "medias",
                    localField: "profileImgId",
                    foreignField: "_id",
                    as: "profileImg"
                })
            },

            {$unwind: mongoHelper.UnwindBuilder<Account>("profileImg")}
        
        ]).next() as (AccountEntity | null)

        if(!foundAccount || foundAccount.password !== password) throw Error("username or password is incorrect")

        const jwtPayload = {
            accountId: foundAccount._id.toHexString(), 
            userId: (foundAccount.user as UserEntity)._id.toHexString()
        },
        
        accessToken = jwtConfig.generateAccessToken(jwtPayload),

        refreshToken = jwtConfig.generateRefreshToken(jwtPayload)

        

        res.json(ApiSuccessResponse<SigninResponseData>({account: foundAccount, auth_key: ""}))

    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }    
}