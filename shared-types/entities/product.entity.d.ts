import { EntityBase } from "./common";
import { Enrollment } from "./enrolment.entity";
import { Media } from "./media.entity";
import { TeacherLesson } from "./teacher-lesson.entity";

export type ProductTypes = "lesson" | "activity"

export interface Product<TID = string> extends EntityBase<TID> {
    name: string;
    type: ProductTypes;
    price: number;
    description: string;
    totalSpaces: number;
    availabaleSpaces: number;
    location: string;

    enrollments?: Enrollment[];
    teacherLessons?: TeacherLesson[];

    productImg?: Media;
    productImgId?: TID;
}