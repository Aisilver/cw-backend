import type { Product, ProductTypes } from "@shared/entities/product.entity.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js"
import type { Media } from "@shared/entities/media.entity.js"

export class SearchRouteService {
    private mongoHelper = new MongoHelper()

    findProducts (searchText: string | number) {
        let conditions: Partial<Record<keyof Product, any>>[] = []

        const isString = isNaN(parseInt(String(searchText).trim()))

        if(isString) {
            conditions.push({name: {$regex: searchText, $options: "i"}})

            conditions.push({location: {$regex: searchText, $options: "i"}})
        } else {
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