import { EntityBase } from "./common";

export interface TeacherLesson <TID = string> extends EntityBase <TID> {
    teacherId: TID;

    productId: TID;
}