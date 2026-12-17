import { Account } from "./account.entity";
import { EntityBase } from "./common";
import { Enrollment } from "./enrolment.entity";

export type OrderStatusTypes = "pending" | "processing" | "completed"

export interface Order <TID = string> extends EntityBase<TID> {
    reference?: string;
    status: OrderStatusTypes;
    total: number;
    enrolmentsBought: number;

    accountId: TID;
    account?: Account;
    enrollments?: Enrollment[]
}