import Joi from "joi";
import { EntityValidator } from "../../abs-classes/entity-validator/entity-validator.class.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import type { User } from "@shared/entities/user.entity.js";

class UserEntityValidator extends EntityValidator<User> {
    protected schemaValidationObj: Joi.ObjectSchema<User & EntityBase> = Joi.object({
        _id: Joi.string().optional(),
        
        firstName: Joi.string().lowercase().required(),
        
        lastName: Joi.string().lowercase().required(),
        
        middleName: Joi.string().lowercase().optional(),
        
        accountId: Joi.string().optional(),
        
        maritalStatus: Joi.string().allow("married" , "single").required(),
        
        gender: Joi.string().allow("male" , "female").required(),
        
        createdAt: Joi.date().default(() => new Date()).optional()
    });
}

export const _USER_ENTITY_VALIDATOR = new UserEntityValidator()