import { ProductRelationship } from "./common";
import { Teacher } from "./teacher.entity";

export interface TeacherLesson<TID = string> extends ProductRelationship <TID> {
    teacherId: TID;
    teacher?: Teacher
}