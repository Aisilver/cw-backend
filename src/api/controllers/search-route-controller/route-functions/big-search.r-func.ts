import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import Joi from "joi";
import { SearchRouteService } from "../services/search-route-ctrl.service.js";
import type { BigSearchOutput } from "@shared/common/big-search.js";
import type { Product } from "@shared/entities/product.entity.js";

export async function SEARCH_RF_searchProducts(req: Request, res: Response) {
    try {
        const service = new SearchRouteService(),
        
        {error, value: keyword} = Joi.string().required().validate(String(req.params['keyword']))

        if(error) throw error

        const findings = await service.findProducts(keyword),

        lessonSearchCategory: BigSearchOutput<"lesson"> = {
            category: "lesson",
            likeables: findings.filter(prd => (prd as Product).type == "lesson")
        },
        
        activitesSearchCategory: BigSearchOutput<"activites"> = {
            category: "activites",
            likeables: findings.filter(prd => (prd as Product).type == "activity")
        }

        res.json(ApiSuccessResponse<BigSearchOutput<any>[]>([lessonSearchCategory, activitesSearchCategory]))
    } catch (error: any) {
        res.json(ApiFailureResponse(error.message))
    }
}