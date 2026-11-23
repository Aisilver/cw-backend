import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import type { SignUpRequestPayload } from "@shared/routes/auth-route/signup-request-payload.type.js";
import { _ACCOUNT_ENTITY_VALIDATOR } from "../../../../database/entity-validators/account-entity.validator.js";
import { _USER_ENTITY_VALIDATOR } from "../../../../database/entity-validators/user-entity.validator.js";
import type { Roles } from "@shared/common/roles-type.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { Account } from "@shared/entities/account.entity.js";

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

        (account as Account).userId = userid.toHexString()

        const {insertedId: accountId} = await _CollectionsManager.collection("account").insertOne({})

        switch(role as Roles) {
            case "parent": await _CollectionsManager.collection("parents").insertOne({accountId: accountId.toHexString()})
                break
            case "student": await _CollectionsManager.collection("students").insertOne({accountId: accountId.toHexString()})
                break
            case "teacher": await _CollectionsManager.collection("teachers").insertOne({accountId: accountId.toHexString()})
                break
        }

         
        
        res.json(ApiSuccessResponse())

    } catch (err: any) {
        res.json(ApiFailureResponse(err.message))
    }
}