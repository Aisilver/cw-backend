import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import type { GetAccountQueryMap } from "@shared/routes/acct-route/get-account-query-map.type.js";
import { ObjectId, type Document } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { AccountEntity, MediaEntity } from "../../../../global-types/mongo-entity.types.js";
import { _MainServerService } from "../../../../services/server.service.js";
import { AuthControllerService } from "../../auth-route-controller/services/auth-route-ctrl.service.js";

export async function ACCT_RF_getAccountByRelation (req: Request, res: Response) {
    try {
        let acct: (AccountEntity | Document) | undefined | null
        
        const mongoHelper = new MongoHelper(),

        service = new AuthControllerService(),
                
        {byStudentId, noCache, byTeacherId, byParentId} = req.query as GetAccountQueryMap,
                
        { CACHED_ONLINE_ACCOUNTS } = _MainServerService
        
        const opertion: Document[] = [
            {
                $match: mongoHelper.MatchBuilder<AccountEntity>({                
                    ...(byStudentId && {studentId: new ObjectId(byStudentId)}),
                
                    ...(byTeacherId && {teacherId: new ObjectId(byTeacherId)}),
                
                    ...(byParentId && {parentId: new ObjectId(byParentId)})
                })
            },
        
            {
                $project: {password: 0}
            },
            ...service.AccountSignInDocumentPipeline(req.query)
        ]
    
        if(!noCache)
            acct = CACHED_ONLINE_ACCOUNTS.find(acct_in_cache => {
                if(byStudentId)
                    return String(acct_in_cache.studentId) == byStudentId
            
                if(byTeacherId)
                    return String(acct_in_cache.teacherId) == byTeacherId
            
                if(byParentId)
                    return String(acct_in_cache.teacherId) == byParentId
            
                return false
            })
        
        if(!acct) 
            acct = await _CollectionsManager.collection("accounts").aggregate(opertion).next()

        res.json(ApiSuccessResponse(acct))
        
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}