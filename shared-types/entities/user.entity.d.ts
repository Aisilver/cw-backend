import { Account } from "./account.entity";
import { EntityBase } from "./common/entity-base";

export type UserMaritalStatusTypes = "married" | "single"

export type UserGenderStatusTypes = "male" | "female"

export interface User extends EntityBase {
    firstName: string;
    lastName: string;
    middleName?: string;
    phoneNumber: string;
    gender: UserGenderStatusTypes;
    maritalStatus: UserMaritalStatusTypes;
    account?: Account
}