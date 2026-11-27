import type { Account } from "@shared/entities/account.entity.js";
import { EntityValidator } from "../../abs-classes/entity-validator/entity-validator.class.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import Joi from "joi";

class AccountEntityValidator extends EntityValidator<Account> {
    protected schemaValidationObj: Joi.ObjectSchema<Account & EntityBase> = Joi.object({
        type: Joi.string().allow("dependant", "primary"),
        
        userName: Joi.string().required(),

        password: Joi.string().required(),        
    });
}

export const _ACCOUNT_ENTITY_VALIDATOR = new AccountEntityValidator()