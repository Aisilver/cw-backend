import type { Request, Response } from "express";
import { ApiFailureResponse, ApiSuccessResponse } from "../../../functions/api-response.func.js";
import type { Order } from "@shared/entities/order-entity.js";
import { _ORDER_ENTITY_VALIDATOR } from "../../../../database/entity-validators/orders-entity.validator.js";
import Joi from "joi";
import { _ENROLLMENT_ENTITY_VALIDATOR } from "../../../../database/entity-validators/enrolment-entity.validator.js";
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js";
import { _MainServerService } from "../../../../services/server.service.js";
import type { EnrollmentEntity, OrderEntity } from "../../../../global-types/mongo-entity.types.js";
import { ObjectId } from "mongodb";
import { JWTConfigurator } from "../../../../classes/jwt-configurator/jwt-configurator.class.js";

export async function ORDERS_RF_createOrder (req: Request, res: Response) {
    try {
        const jwtConfig = new JWTConfigurator(),

        {accountId} = jwtConfig.getRequestJwtPayloadExtractor(req),
        
        {enrollments, ...rest} = (req.body as Order),

        {CACHED_ONLINE_ACCOUNTS} = _MainServerService,

        {error: orderValErr, value} = _ORDER_ENTITY_VALIDATOR.validate(rest),

        validOrder = value as OrderEntity

        if(orderValErr) throw orderValErr

        const {error: enrrolmentsValErr, value: _validEnrollments} = Joi.array().items(_ENROLLMENT_ENTITY_VALIDATOR.SchemaObject)
            .required()
            .validate(enrollments)

        if(enrrolmentsValErr) throw enrrolmentsValErr;

        const ValidEnrolments = _validEnrollments as EnrollmentEntity[]

        validOrder.accountId = new ObjectId(validOrder.accountId)

        const {acknowledged: orderInserted, insertedId: orderId} = await _CollectionsManager.collection('orders').insertOne(validOrder)

        if(!orderInserted) throw Error('failed to save order')

        for (const enrol of ValidEnrolments) {
            enrol.orderId = orderId
0
            enrol.studentId = new ObjectId(enrol.studentId)

            enrol.productId = new ObjectId(enrol.productId)
        }

        const {acknowledged: enrollmentsInserted} = await _CollectionsManager.collection('enrollments').insertMany(ValidEnrolments)

        if(!enrollmentsInserted) throw Error("failed to insert enrollments")

        const cahchedAccount = CACHED_ONLINE_ACCOUNTS.findAndPop(acct_in_cache => String(acct_in_cache._id) == accountId)

        if(cahchedAccount) {
            cahchedAccount.myEnrolments = [...(cahchedAccount.myEnrolments ?? []), ...(enrollments ?? [])]

            CACHED_ONLINE_ACCOUNTS.add(cahchedAccount)
        }

        res.json(ApiSuccessResponse(orderId))

    } catch (error: any) {
        res.json(ApiFailureResponse(error))
    }
}