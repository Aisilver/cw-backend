import { Product } from "../entities"

export type BigSearchCategory = {
    "lesson": Product;

    "activites": Product;
}

export type BigSearchOutput <Category extends keyof BigSearchCategory = any> = {
    category: Category;

    likeables: BigSearchCategory[Category] [];
}