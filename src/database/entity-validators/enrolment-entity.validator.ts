import type { ObjectSchema } from "joi";
import { EntityValidator } from "../../abs-classes/entity-validator/entity-validator.class.js";
import Joi from "joi";
import type { Enrollment } from "@shared/entities/enrolment.entity.js";

class EnrollmentEntityValidator extends EntityValidator<Enrollment> {
    protected schemaValidationObj: ObjectSchema<Enrollment> = Joi.object({
        productId: Joi.string().required(),
        studentId: Joi.string().required(),
        status: Joi.string().allow("pending", "confirmed", "rejected" )
    });
}

export const _ENROLLMENT_ENTITY_VALIDATOR = new EnrollmentEntityValidator()