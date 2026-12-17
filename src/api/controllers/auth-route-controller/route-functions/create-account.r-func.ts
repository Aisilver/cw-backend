import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import type { SignUpRequestPayload } from "@shared/routes/auth-route/signup-request-payload.type.js";
import { _ACCOUNT_ENTITY_VALIDATOR } from "../../../../database/entity-validators/account-entity.validator.js";
import { _USER_ENTITY_VALIDATOR } from "../../../../database/entity-validators/user-entity.validator.js";
import type { Roles } from "@shared/common/roles-type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { _AuthRouteCTRLEventService } from "../services/auth-route-ctrl-events.service.js";
import type { AccountEntity } from "../../../../global-types/mongo-entity.types.js";
import { ANALYTICS_TRIGGER_SUBSCRITION } from "../../../../subscritions/analytics-trigger.sub.js";

export async function AUTH_createAccount(req: Request, res: Response) {
    try {
        const {value: payload, error} = Joi.object<SignUpRequestPayload>({
            account: _ACCOUNT_ENTITY_VALIDATOR.SchemaObject.required(),

            user: _USER_ENTITY_VALIDATOR.SchemaObject.required(),

            profileImageRef: Joi.string().optional(),

            role: Joi.string<Roles>().required()
        }).validate(req.body)   

        if(error) throw error

        const {account, role, profileImageRef, user} = (payload as SignUpRequestPayload);

        const {insertedId: userid} = await _CollectionsManager.collection("users").insertOne(user);

        (account as AccountEntity).userId = userid

        const {insertedId: accountId} = await _CollectionsManager.collection("accounts").insertOne(account)

        _AuthRouteCTRLEventService.triggerUserRoleAssignmentEvent({accountId, role})

        if(profileImageRef)
            _AuthRouteCTRLEventService.triggerUserProfileImageSaveEvent({accountId, fileRef: profileImageRef})
        
        ANALYTICS_TRIGGER_SUBSCRITION.next()

        res.json(ApiSuccessResponse())

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}