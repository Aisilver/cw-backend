import type { CollectionTypeDefinition } from "@shared/entities/common/collection-type-def.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";

export class MongoHelper {
    LookUpBuilder<
        LookerCollection, 

        TargetCollection>

        (aggr: {

            from: keyof CollectionTypeDefinition,

            localField: keyof (LookerCollection & EntityBase),

            foreignField: keyof (TargetCollection & EntityBase),

            as: keyof LookerCollection;

        }) {return aggr}

    UnwindBuilder<Collection>(path: keyof Collection) {
        return {
            path: "$" + String(path), 
            preserveNullAndEmptyArrays: true
        }
    }

    MatchBuilder<Collection> (query: Partial<Collection>) {
        return query
    }
}