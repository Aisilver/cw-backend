import { EntityBase } from "./common";
import { Product } from "./product.entity";
import { Student } from "./student.entity";

export interface Enrollment <TID = string> extends EntityBase<TID> {
    studentId: TID;
    student?: Student;

    productId: TID;
    product?: Product;
}