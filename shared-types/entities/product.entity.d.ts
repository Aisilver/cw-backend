import { EntityBase } from "./common";
import { Media } from "./media.entity";

export type ProductTypes = "lesson" | "activity"

export interface Product<TID = string> extends EntityBase<TID> {
    name: string;
    type: ProductTypes;
    price: number;
    description: string;
    totalSpaces: number;
    availabaleSpaces: number;
    location: string;

    productImg?: Media;
    productImgId?: TID;
}