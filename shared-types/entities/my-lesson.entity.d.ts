import { EntityBase } from "./common";

export interface MyLesson <TID = string> extends EntityBase <TID> {
    teacherId: TID;

    productId: TID;
}