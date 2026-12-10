import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { ItExists } from "@shared/common/it-exists.js";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { AccountEntity } from "../../../../global-types/mongo-entity.types.js";

export async function AUTH_RF_verifyUsername (req: Request, res: Response) {
    try {
        const mongoHelper = new MongoHelper, 
        
        {error, value: username} = Joi.string().required().validate(req.params['username'])

        if(error) throw error

        const foundAccount = await _CollectionsManager.collection("accounts").findOne(
            mongoHelper.MatchBuilder<AccountEntity>({userName: username}),
             
            {projection: mongoHelper.ProjectionBuilder<AccountEntity>({_id: 1})})

        res.json(ApiSuccessResponse<ItExists>({exists: foundAccount != null}))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}