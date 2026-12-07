import { EntityBase } from "./common";

export interface AppLocation <TID = string> extends EntityBase<TID> {
    value: string;
}