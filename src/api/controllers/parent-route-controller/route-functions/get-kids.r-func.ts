import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import { _MainServerService } from "../../../../services/server.service.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { Student } from "@shared/entities/student.entity.js";
import { ObjectId, type Document } from "mongodb";
import type { GetKidsQueryMap } from "@shared/routes/parent-route/get-kids-query-map.js";
import type { EnrollmentEntity } from "../../../../global-types/mongo-entity.types.js";

export async function PARENT_RF_getKids (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper(),

        jwtConfig = new JWTConfigurator(),

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService,
        
        {accountId} =  jwtConfig.getRequestJwtPayloadExtractor(req),

        {include_enrollments} = req.query as GetKidsQueryMap,

        acct_in_cache = CACHED_ONLINE_ACCOUNTS.find(acct_in_cache => String(acct_in_cache._id) == accountId)

        if(!acct_in_cache) throw Error("account not cached")

        const {parentId: cacheParentId} = acct_in_cache,
        
        pipeline: Document[] = [
            {
                $match: mongoHelper.MatchBuilder<Student>({parentId: new ObjectId(cacheParentId)})
            }
        ]

        if(include_enrollments)
            pipeline.push({
                $lookup: mongoHelper.LookUpBuilder<Student, EnrollmentEntity>({
                    from: "enrollments",
                    localField: "_id",
                    foreignField: "studentId",
                    as: "enrollments"
                })
            })

        const children = await _CollectionsManager.collection("students").aggregate(pipeline).toArray()

        res.json(ApiSuccessResponse(children))
    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}