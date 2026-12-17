import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { GetAccountQueryMap } from "@shared/routes/acct-route/get-account-query-map.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { AccountEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId, type Document } from "mongodb";
import { _MainServerService } from "../../../../services/server.service.js";
import { AuthControllerService } from "../../auth-route-controller/services/auth-route-ctrl.service.js";
import { IdValidator } from "../../../functions/id-validator.func.js";

export async function ACCT_RF_getAccount (req: Request, res: Response) {
    try {
        let acct: (AccountEntity | Document) | undefined | null

        const mongoHelper = new MongoHelper(),

        service = new AuthControllerService(),

        {noCache} = req.query as GetAccountQueryMap,

        { CACHED_ONLINE_ACCOUNTS } = _MainServerService,
        
        {error, value: accountId} = IdValidator(req.params['accountId'])
        
        if(error) throw error
        
        const opertion: Document[] = [
            {
                $match: mongoHelper.MatchBuilder<AccountEntity>({_id: new ObjectId(accountId)})
            },
            {
                $project: {password: 0}
            },

            ...service.AccountSignInDocumentPipeline(req.query)
        ]

        if(!noCache)
            acct = CACHED_ONLINE_ACCOUNTS.find(acct_in_cache => String(acct_in_cache._id) == String(accountId))

        if(!acct) {
            acct = await _CollectionsManager.collection("accounts").aggregate(opertion).next()
        }
            
        res.json(ApiSuccessResponse(acct))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}