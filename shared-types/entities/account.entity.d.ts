import { Admin } from "./admin.entity";
import { EntityBase } from "./common/entity-base";
import { Enrollment } from "./enrolment.entity";
import { Media } from "./media.entity";
import { Order } from "./order-entity";
import { Parent } from "./parent.entity";
import { Student } from "./student.entity";
import { TeacherLesson } from "./teacher-lesson.entity";
import { Teacher } from "./teacher.entity";
import { User } from "./user.entity";

export type AccountTypes = "dependant" | "primary"

export interface Account<TID = string> extends EntityBase<TID> {
    type: AccountTypes;
    userName: string;
    password: string;

    user?: User;
    userId?: TID;
    
    admin?: Admin;
    adminId?: TID;

    teacher?: Teacher;
    teacherId?: TID;
    
    student?: Student;
    studentId?: TID;
    
    parent?: Parent
    parentId?: TID;
    
    profileImg?: Media;
    profileImgId?: TID;

    myEnrolments?: Enrollment[]

    myOrders?: Order[]

    myLessons?: TeacherLesson[]

    myKids?: Student[]

    myParent?: Parent;
}