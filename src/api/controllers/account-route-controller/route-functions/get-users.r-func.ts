import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { GetAccountsQueryMap } from "@shared/routes/acct-route/get-account-query-map.type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { AccountEntity, MediaEntity, UserEntity } from "../../../../global-types/mongo-entity.types.js";

export async function ACCT_RF_getUsers (req: Request, res: Response) {
    try {
        
        const mongoHelper = new MongoHelper(),

        {keyword} = req.query as GetAccountsQueryMap,

        operation = [
            {
                $match: keyword?.trim() ? {
                    $or: [
                        mongoHelper.MatchBuilder<UserEntity>({firstName: {$regex: keyword.trim(), $options: "i"}}),
                        mongoHelper.MatchBuilder<UserEntity>({lastName: {$regex: keyword.trim(), $options: "i"}})
                    ]
                }: {}
            },

            {
                $project: {password: 0}
            },

            {
                $lookup: mongoHelper.LookUpBuilder<UserEntity, AccountEntity>({
                    from: "accounts",
                    localField: "_id",
                    foreignField: "userId",
                    as: "account"
                })
            },

            {$unwind: mongoHelper.UnwindBuilder<UserEntity>("account")},

            {
                $lookup: mongoHelper.LookUpBuilder<UserEntity, MediaEntity>({
                    from: "medias",
                    //@ts-ignore
                    localField: "account.profileImgId",
                    foreignField: "_id",
                    //@ts-ignore
                    as: "profileImg"
                })
            },

            {$unwind: mongoHelper.UnwindBuilder<AccountEntity>("profileImg")},

            {
                $set: {
                    "account.profileImg": "$profileImg"
                }
            },

            {$unset: "profileImg"},

            {$sort: {createdAt: -1}}
        ]

        const users = await _CollectionsManager.collection("users").aggregate(operation).toArray()

        res.json(ApiSuccessResponse(users))

    } catch (error: any) {
       res.json(ApiFailureResponse(error)) 
    }
}