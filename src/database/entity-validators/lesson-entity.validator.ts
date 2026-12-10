import type { Product } from "@shared/entities/product.entity.js";
import { EntityValidator } from "../../abs-classes/entity-validator/entity-validator.class.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import type { ObjectSchema } from "joi";
import Joi from "joi";

class LessonEntityValidator extends EntityValidator<Product> {
    protected schemaValidationObj: ObjectSchema<Product<string> & EntityBase> = Joi.object({
        name: Joi.string().lowercase().required(),
        
        description: Joi.string().max(300).required(),
        
        location: Joi.string().lowercase().replace(/ /g, "_").required(),
        
        type: Joi.string().allow("lesson", "activity").required(),
        
        availabaleSpaces: Joi.number().not(0).required(),
        
        totalSpaces: Joi.number().not(0).required(),
        
        price: Joi.number().not(0).required(), 

        productImgId: Joi.string().optional()
    });
}

export const _LESSON_ENTITY_VALIDATOR = new LessonEntityValidator()