import Joi from "joi";

export function IdValidator (id?: any) {
    return Joi.string().required().validate(id)
}