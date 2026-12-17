import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import type { SignUpRequestPayload } from "@shared/routes/auth-route/signup-request-payload.type.js";
import { _ACCOUNT_ENTITY_VALIDATOR } from "../../../../database/entity-validators/account-entity.validator.js";
import { _USER_ENTITY_VALIDATOR } from "../../../../database/entity-validators/user-entity.validator.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";
import { _MainServerService } from "../../../../services/server.service.js";
import type { AccountEntity } from "../../../../global-types/mongo-entity.types.js";
import type { Student } from "@shared/entities/student.entity.js";
import { ObjectId } from "mongodb";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import { _AuthRouteCTRLEventService } from "../../auth-route-controller/services/auth-route-ctrl-events.service.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";

export async function PARENT_RF_registerChild (req: Request, res: Response) {
    try {
        const jwtConfig = new JWTConfigurator(),

        mongoHelper = new MongoHelper(),

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService,

        {accountId} = jwtConfig.getRequestJwtPayloadExtractor(req),

        cached_acct = CACHED_ONLINE_ACCOUNTS.find(acct_in_cache => String(acct_in_cache._id) == accountId),

        {error, value} = Joi.object<SignUpRequestPayload>({
            account: _ACCOUNT_ENTITY_VALIDATOR.SchemaObject.required(),

            user: _USER_ENTITY_VALIDATOR.SchemaObject.required(),

            profileImageRef: Joi.string().optional(),
        })
        .unknown(true)
        .validate(req.body)

        if(!cached_acct) throw Error("account not cached")

        if(error) throw error

        const validPaylodoad = value as SignUpRequestPayload,
        
        {account, user, profileImageRef} = validPaylodoad

        const {insertedId: childUserId} = await _CollectionsManager.collection("users").insertOne(user);

        if(!childUserId) throw Error("failed to child user data");

        (account as AccountEntity).userId = childUserId

        const {insertedId: childAccountId} = await _CollectionsManager.collection("accounts").insertOne(account)

        if(!childAccountId) throw Error("failed to create child account data")

        const newStudent: Student<ObjectId> & EntityBase = {
            accountId: childAccountId,
            parentId: new ObjectId(cached_acct.parentId),
            createdAt: new Date()
        }

        const {insertedId: newStudentId} = await _CollectionsManager.collection("students").insertOne(newStudent)

        if(!newStudentId) throw Error("failed to create student data")

        const {} = await _CollectionsManager.collection("accounts").updateOne(
            mongoHelper.MatchBuilder<AccountEntity>({_id: new ObjectId(childAccountId)}),
            
            {
                $set: mongoHelper.UpdateBuilder<AccountEntity>({studentId: new ObjectId(newStudentId)})
            }
        )

        if(profileImageRef)
            _AuthRouteCTRLEventService.triggerUserProfileImageSaveEvent({fileRef: profileImageRef, accountId: childAccountId})

        //@ts-ignore
        newStudent._id = newStudentId

        cached_acct.myKids = [...(cached_acct.myKids ?? []), newStudent]

        CACHED_ONLINE_ACCOUNTS.findAndReplace(c_acct => String(c_acct._id) == accountId, cached_acct)

        res.json(ApiSuccessResponse(newStudent))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}