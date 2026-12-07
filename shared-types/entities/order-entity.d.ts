import { Account } from "./account.entity";
import { EntityBase } from "./common";

export interface Order <TID = string> extends EntityBase<TID> {
    accountId: TID;
    account?: Account;

    total: number;
}