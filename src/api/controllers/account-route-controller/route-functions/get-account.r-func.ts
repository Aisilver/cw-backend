import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { GetAccountQueryMap } from "@shared/routes/acct-route/get-account-query-map.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { AccountEntity, MediaEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId, type Document } from "mongodb";
import { _MainServerService } from "../../../../services/server.service.js";

export async function ACCT_RF_getAccount (req: Request, res: Response) {
    try {
        let acct: (AccountEntity | Document) | undefined | null

        const mongoHelper = new MongoHelper(),

        {byStudentId, checkCache} = req.query as GetAccountQueryMap,

        { CACHED_ONLINE_ACCOUNTS } = _MainServerService


        if(checkCache)
            acct = CACHED_ONLINE_ACCOUNTS.find(acct_in_cache => acct_in_cache.studentId == byStudentId)

        if(!acct)
            acct = await _CollectionsManager.collection("accounts").aggregate([
                {
                    $match: mongoHelper.MatchBuilder<AccountEntity>({
                        studentId: new ObjectId(byStudentId)
                    })
                },

                {
                    $lookup: mongoHelper.LookUpBuilder<AccountEntity, MediaEntity>({
                        from: "medias",
                        localField: "studentId",
                        foreignField: "_id",
                        as: "profileImg"
                    })
                }, {
                    $unwind: mongoHelper.UnwindBuilder<AccountEntity>("profileImg")
                }
            ]).next()

        res.json(ApiSuccessResponse(acct))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}