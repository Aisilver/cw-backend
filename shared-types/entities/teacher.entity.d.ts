import { Account } from "./account.entity";
import { EntityBase } from "./common";
import { MyLesson } from "./my-lesson.entity";

export interface Teacher <TID = string> extends EntityBase<TID> {
    myLessons?: MyLesson<TID>[];
    
    account?: Account;
    accountId: TID;
}