import { Product } from "../product.entity";
import { EntityBase } from "./entity-base";

export interface ProductRelationship <TID> extends EntityBase <TID>{
    productId: TID;
    product?: Product
}