import type { ObjectSchema } from "joi";
import { EntityValidator } from "../../abs-classes/entity-validator/entity-validator.class.js";
import Joi from "joi";
import { RandomNumber } from "../../functions/random-number.func.js";
import type { Order } from "@shared/entities/order-entity.js";

class OrderEntityValidator extends EntityValidator<Order> {
    protected schemaValidationObj: ObjectSchema<Order> = Joi.object({
        accountId: Joi.string().required(),
        
        enrolmentsBought: Joi.number().required(),
        
        reference: Joi.string().default(() => `ORDER_${RandomNumber(4)}`),
        
        status: Joi.string().allow('pending', 'processing', 'completed').required(),
        
        total: Joi.number().required()
    });
}

export const _ORDER_ENTITY_VALIDATOR = new OrderEntityValidator()