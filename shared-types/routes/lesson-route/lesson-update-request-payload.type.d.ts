import { Product } from "../../entities"
import { LessonCreationRequestPayload } from "./lesson-creation-request-payload.type"

export type LessonEditRequestpayload = {
    oldData: Product;
    newData: LessonCreationRequestPayload
}