import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import type { SigninCredentials } from "@shared/routes/auth-route/sign-in-cred.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { AccountEntity, UserEntity } from "../../../../global-types/mongo-entity.types.js";
import type { SigninResponseData } from "@shared/routes/auth-route/sign-in-response-data.type.js";
import { AuthControllerService } from "../services/auth-route-ctrl.service.js";
import { _MainServerService } from "../../../../services/server.service.js";
import { ObjectId } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";


export async function AUTH_RF_login (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),
        
        service = new AuthControllerService(),

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService,
        
        {error, value: loginCred} = Joi.object<SigninCredentials>({
            username: Joi.string().required(),
            password: Joi.string().required()
        }).validate(req.body)

        if(error) throw error
        
        const {password, username} = (loginCred as SigninCredentials),
        
        foundAccount = await _CollectionsManager.collection("accounts").aggregate([
            
            {$match: mongoHelper.MatchBuilder<AccountEntity>({userName: username})},

            ...service.AccountSignInDocumentPipeline({
                    inc_myEnrolments: true,
                    inc_myLessons: true
                })

            ]).next() as (AccountEntity | null)

        if(!foundAccount || foundAccount.password !== password) throw Error("username or password is incorrect")

        const jwtPayload = {
            accountId: foundAccount._id.toHexString(), 
            userId: (foundAccount.user as UserEntity)._id.toHexString()
        },
        
        accessToken = service.setResponseRefeshTokenAndGetAccessToken(res, jwtPayload)

        CACHED_ONLINE_ACCOUNTS.findAndPop(acct => new ObjectId(acct._id) == foundAccount._id)

        CACHED_ONLINE_ACCOUNTS.add(foundAccount)

        res.json(ApiSuccessResponse<SigninResponseData>({account: foundAccount, auth_key: accessToken}))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }    
}