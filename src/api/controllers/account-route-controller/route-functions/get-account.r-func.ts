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

        accountId = req.params['accountId'],

        {byStudentId, noCache, byTeacherId} = req.query as GetAccountQueryMap,

        { CACHED_ONLINE_ACCOUNTS } = _MainServerService


        if(!noCache)
            acct = CACHED_ONLINE_ACCOUNTS.find(acct_in_cache => {
                if(accountId) {
                    return String(acct_in_cache._id) == String(accountId)
                } else {

                    if(byStudentId)
                        return String(acct_in_cache.studentId) == byStudentId

                    if(byTeacherId)
                        return String(acct_in_cache._id) == byTeacherId
                }

                return false
            })

        if(!acct)
            acct = await _CollectionsManager.collection("accounts").aggregate([
                {
                    $match: mongoHelper.MatchBuilder<AccountEntity>({
                        ...(accountId && {_id: new ObjectId(String(accountId))}),

                        ...((!accountId && byStudentId) && {studentId: new ObjectId(byStudentId)}),

                        ...((!accountId && byTeacherId) && {teacherId: new ObjectId(byTeacherId)})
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