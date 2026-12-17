import { Account, Admin, Enrollment, Media, Parent, Product, Student, Teacher, User } from "..";
import { AppLocation } from "../location.entity";
import { TeacherLesson } from "../teacher-lesson.entity";
import { Order } from "../order-entity";

export type CollectionTypeDefinition = {
    users: User,
    
    accounts: Account;

    teachers: Teacher;

    parents: Parent;

    admins: Admin;

    students: Student;   

    medias: Media;

    lessons: Product;

    enrollments: Enrollment;

    orders: Order;

    teacherLessons: TeacherLesson;

    locations: AppLocation;
}