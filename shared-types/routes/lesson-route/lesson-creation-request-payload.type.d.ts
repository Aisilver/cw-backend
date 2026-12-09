import { Product } from "../../entities"

export type LessonCreationRequestPayload = {
    lesson: Product
    imageRef?: string
}