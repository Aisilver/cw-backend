import type { Product, ProductTypes } from "@shared/entities/product.entity.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js"
import type { Media } from "@shared/entities/media.entity.js"

export class SearchRouteService {
    private mongoHelper = new MongoHelper()

    findProducts (searchText: string | number) {
        const conditions: Partial<Record<keyof Product, any>>[] = [
            {name: {$regex: searchText, $options: "i"}},
            {location: {$regex: searchText, $options: "i"}}
        ]

        if(String(searchText).trim() !== "" && Number.isFinite(Number(searchText))) {
            conditions.push({price: { $gte: Number(searchText) }})

            conditions.push({availabaleSpaces: { $gte: Number(searchText) }})
        }

        return _CollectionsManager.collection("lessons")

        .aggregate([
            {
                $match: {
                    $or: conditions
                }
            },

            {
                $lookup: this.mongoHelper.LookUpBuilder<Product, Media>({
                    from: "medias",
                    localField: "productImgId",
                    foreignField: "_id",
                    as: "productImg"
                })
            },

            {
                $unwind: this.mongoHelper.UnwindBuilder<Product>("productImg")
            }
        ]).toArray()
    }
}