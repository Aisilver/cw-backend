import { Account } from "./account.entity";
import { EntityBase } from "./common";

export interface Parent <TID = string> extends EntityBase<TID> {
    account?: Account;
    accountId: TID;
}