import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import type { ItExists } from "@shared/common/it-exists.js";

export async function AUTH_RF_verifyPhoneNumber (req: Request, res: Response) {
    try {
        const {error, value: phoneNumber} = Joi.string().required().validate(req.params['phoneNumber'])

        if(error) throw error

        const foundUser = await _CollectionsManager.collection("users").findOne(
            {phoneNumber},
            {
                projection: {
                    _id: 1
                }
            }
        )

        res.json(ApiSuccessResponse<ItExists>({exists: foundUser != null}))
        
    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }
}