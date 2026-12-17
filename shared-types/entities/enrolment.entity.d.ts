import { ProductRelationship } from "./common";
import { Order } from "./order-entity";
import { Student } from "./student.entity";

export type EnrolmentStatusTypes = "pending" | "confirmed" | "rejected" 

export interface Enrollment <TID = string> extends ProductRelationship <TID> {
    studentId: TID;
    student?: Student;

    orderId?: TID;
    order?: Order

    status: EnrolmentStatusTypes
}