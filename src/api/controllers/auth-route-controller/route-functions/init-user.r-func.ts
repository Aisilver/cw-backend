import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import { API_COOKIES_KEY_CONSTANT } from "../../../../constants/api-cookies-keys.const.js";
import { _AuthControllerCacheService } from "../services/auth-route-cache.service.js";
import { _MainServerService } from "../../../../services/server.service.js";
import type { AccountEntity } from "../../../../global-types/mongo-entity.types.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { ObjectId } from "mongodb";
import { AuthControllerService } from "../services/auth-route-ctrl.service.js";
import type { SigninResponseData } from "@shared/routes/auth-route/sign-in-response-data.type.js";

const {REFRESH_TOKEN_KEY} = API_COOKIES_KEY_CONSTANT,

jwtConfig = new JWTConfigurator() 

async function requestCookieRefreshTokenAuthenticationAndJwtPayloadExtraction (req: Request) {
    const cookieRefreshToken = req.cookies[REFRESH_TOKEN_KEY]
    
    if (!cookieRefreshToken) throw Error("no refresh token found in cookie")    
        
    const payload = await jwtConfig.verifyToken(cookieRefreshToken, 'refresh'),
    
    {userId} = payload,
    
    storedRefreshToken = _AuthControllerCacheService.REFRESH_TOKENS.get(userId)

    if(!storedRefreshToken) throw Error("no refresh token found in cache")
    
    if(storedRefreshToken !== cookieRefreshToken) {
        _AuthControllerCacheService.REFRESH_TOKENS.delete(userId)

        throw Error("invalid token")
    }

    return payload
}

export async function AUTH_RF_initializeUser (req: Request, res: Response) {
    try {
        let account!: AccountEntity

        const mongoHelper = new MongoHelper(),

        service = new AuthControllerService(),
        
        payload = await requestCookieRefreshTokenAuthenticationAndJwtPayloadExtraction(req),

        {accountId} = payload,

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService,

        accountInCache = CACHED_ONLINE_ACCOUNTS.find(acct => new ObjectId(acct._id) == new ObjectId(accountId))

        if(!CACHED_ONLINE_ACCOUNTS.exists() || !accountInCache) {
            account = await _CollectionsManager.collection("accounts").aggregate([
                
                {$match: mongoHelper.MatchBuilder<AccountEntity>({_id: new ObjectId(accountId)})},

                ...service.AccountSignInDocumentPipeline({
                    inc_myEnrolments: true,
                    inc_myLessons: true
                })

            ]).next() as AccountEntity

            if(!account) throw Error("account cannot be found")

            CACHED_ONLINE_ACCOUNTS.add(account)
        }

        const accessToken = service.setResponseRefeshTokenAndGetAccessToken(res, payload)

        res.json(ApiSuccessResponse<SigninResponseData>({account: accountInCache ?? account, auth_key: accessToken}))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}
