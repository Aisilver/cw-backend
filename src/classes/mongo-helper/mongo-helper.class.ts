import type { CollectionTypeDefinition } from "@shared/entities/common/collection-type-def.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";

export class MongoHelper {
    LookUpBuilder = <
        LookerCollection, 

        TargetCollection>

        (aggr: {

            from: keyof CollectionTypeDefinition,

            localField: keyof (LookerCollection & EntityBase),

            foreignField: keyof (TargetCollection & EntityBase),

            as: keyof LookerCollection;

        }) =>  aggr

    UnwindBuilder<Collection>(path: keyof Collection, preserveNullAndEmptyArrays = true) {
        return {
            path: "$" + String(path), 
            preserveNullAndEmptyArrays
        }
    }

    MatchBuilder = <Collection> (query: Partial<Record<keyof Collection, any>>) => query

    UpdateBuilder = <Collection> (query: Partial<Collection>) => query

    ProjectionBuilder = <Collection> (query: Partial<Record<keyof Collection, number>>) => query
}