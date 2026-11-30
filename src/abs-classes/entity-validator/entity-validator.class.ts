import type { EntityBase } from "@shared/entities/common/entity-base.js";
import Joi from "joi";

export abstract class EntityValidator<Schema> {
    private baseObjectSchema = Joi.object({
        _id: Joi.string().optional(),
        
        createdAt: Joi.date().default(() => new Date()),
    })

    protected abstract schemaValidationObj: Joi.ObjectSchema<Schema & EntityBase>

    get SchemaObject () {
        return this.baseObjectSchema.concat(this.schemaValidationObj) 
    }

    validate (body: Schema) {
        return this.SchemaObject
        
        .required()

        .unknown(true)

        .validate(body)
    }
} 