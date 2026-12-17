import type { Account } from "@shared/entities/account.entity.js";
import { EntityValidator } from "../../abs-classes/entity-validator/entity-validator.class.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import Joi from "joi";
import { RandomNumber } from "../../functions/random-number.func.js";

class AccountEntityValidator extends EntityValidator<Account> {
    protected schemaValidationObj: Joi.ObjectSchema<Account & EntityBase> = Joi.object({
        type: Joi.string().allow("dependant", "primary").default(() => 'dependant'),
        
        userName: Joi.string().empty('').default(() => `user_${RandomNumber(5)}`).optional(),

        password: Joi.string().empty('').default(() => `pass_${RandomNumber(5)}`).optional(),        
    });
}

export const _ACCOUNT_ENTITY_VALIDATOR = new AccountEntityValidator()