import type { Request, Response } from "express";
import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ApiFailureResponse, ApiSuccessResponse } from "../../functions/api-response.func.js";
import Joi from "joi";
import { _CollectionsManager } from "../../../database/classes/collections-manager.class.js";
import { JWTConfigurator } from "../../../classes/jwt-configurator/jwt-configurator.class.js";
import type { Admin } from "@shared/entities/admin.entity.js";
import { ObjectId } from "mongodb";
import { MongoHelper } from "../../../classes/mongo-helper/mongo-helper.class.js";
import type { AccountEntity } from "../../../global-types/mongo-entity.types.js";
import { _MainServerService } from "../../../services/server.service.js";

class AdminRouteController extends RouteController {
    protected routeBaseUri: string = "admin";

    private passkey = "godiswithus"

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/:passPhrese").get((req, res) => this.onAdminCreateRequest(req, res))   
    }

    private async onAdminCreateRequest (req: Request, res: Response) {
        try {
            const jwtConfig = new JWTConfigurator(),

            mongoHelper = new MongoHelper(),

            {CACHED_ONLINE_ACCOUNTS} = _MainServerService,
            
            {error, value: passPhrese} = Joi.string().required().validate(req.params['passPhrese']),

            {accountId} = jwtConfig.getRequestJwtPayloadExtractor(req)

            if(error) throw error

            if(passPhrese !== this.passkey) throw Error("incorrect passphrase")

            const newAdmin: Admin<ObjectId> = {accountId: new ObjectId(accountId)},
            
            {acknowledged, insertedId: newAdminId} = await _CollectionsManager.collection("admins").insertOne(newAdmin)

            if(!acknowledged) throw Error("failed to create admin")

            const {modifiedCount} = await _CollectionsManager.collection("accounts").updateOne(
                mongoHelper.MatchBuilder<AccountEntity>({_id: new ObjectId(accountId)}),

                {$set: mongoHelper.MatchBuilder<AccountEntity>({adminId: newAdminId})}
            )

            if(!modifiedCount) throw Error("Failed to update admin status")

            const acct_in_cahche = CACHED_ONLINE_ACCOUNTS.find(ac_in_cach => String(ac_in_cach._id) == accountId)

            if(acct_in_cahche) {
                acct_in_cahche.adminId = newAdminId

                acct_in_cahche.admin = newAdmin

                CACHED_ONLINE_ACCOUNTS.findAndReplace(ac_in_cach => String(ac_in_cach._id) == accountId, acct_in_cahche)
            }
               

            res.json(ApiSuccessResponse(newAdmin))
        } catch (error: any) {
            res.json(ApiFailureResponse(error))
        }
    }
}

export const _AdminRouteController = new AdminRouteController("AdminRouteController", {useJwtMiddleware: true})