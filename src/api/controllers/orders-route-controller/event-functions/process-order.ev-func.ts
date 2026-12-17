import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"
import { ObjectId } from "mongodb"
import type { EnrollmentEntity, OrderEntity, ProductEntity } from "../../../../global-types/mongo-entity.types.js"
import { ANALYTICS_TRIGGER_SUBSCRITION } from "../../../../subscritions/analytics-trigger.sub.js"

export type ProcessOrderEventParam = {
    orderId: string
}

export async function ORDERS_EVF_processOrder (param: ProcessOrderEventParam) {
    const {orderId} = param,

    mongoHelper = new MongoHelper(),

    orderFromDB = await _CollectionsManager.collection("orders").aggregate([
        {
            $match: mongoHelper.MatchBuilder<OrderEntity>({_id: new ObjectId(orderId)})
        },

        {
            $lookup: mongoHelper.LookUpBuilder<OrderEntity, EnrollmentEntity>({
                from: 'enrollments',
                localField: "_id",
                foreignField: "orderId",
                as: 'enrollments'
            })
        }
    ]).next()

    if(!orderFromDB) throw Error('order could not be found')

    const LessonEnrolMap = new Map<string , EnrollmentEntity[]>(),
    
    {enrollments} = orderFromDB as OrderEntity

    for (const enrol of enrollments as EnrollmentEntity[]) {
        const productId = String(enrol.productId),
        
        le_en_pair = LessonEnrolMap.get(productId)

        if(!le_en_pair) {
            LessonEnrolMap.set(productId, [enrol])
        } else {
            le_en_pair.push(enrol)
        }
    }

    for (const [productId, enrollments] of LessonEnrolMap.entries()) {
        const lessonFromDb = await _CollectionsManager.collection('lessons').findOne(
            mongoHelper.MatchBuilder<ProductEntity>({_id: new ObjectId(productId)}),

            {
                projection: mongoHelper.ProjectionBuilder<ProductEntity>({
                    availabaleSpaces: 1, 
                    name: 1, 
                })
            }
        )
        
        if(!lessonFromDb) throw Error(`order process haulted lesson of id ${productId} could not be found`)

        const {availabaleSpaces, name} = lessonFromDb as ProductEntity,
        
        numberOfEnrollments = enrollments.length,

        enrollableCount = Math.min(availabaleSpaces, numberOfEnrollments),

        enroillmentsTobeconfirmed = enrollments.slice(0, enrollableCount),

        enroillmentsToberejected = enrollments.slice(enrollableCount)

        const {modifiedCount: bulkUpdateModifiedCount} = await _CollectionsManager.collection("enrollments").bulkWrite([
            ...enroillmentsTobeconfirmed.map(({ _id }) => ({
                updateOne: {
                    filter: { _id },
                    update: { $set: { status: "confirmed" } }
                }
            })),
        
            ...enroillmentsToberejected.map(({ _id }) => ({
                updateOne: {
                    filter: { _id },
                    update: { $set: { status: "rejected" } }
                }
            }))
        ]);

        if(!bulkUpdateModifiedCount) throw Error(`no update happened for enrollments under lesson ID: ${productId}`)

        const {modifiedCount: lessonSpacesUpdateCount} = await _CollectionsManager.collection("lessons").updateOne(
            mongoHelper.MatchBuilder<ProductEntity>({_id: new ObjectId(productId)}),
            
            {
                $inc: mongoHelper.UpdateBuilder<ProductEntity>({availabaleSpaces: -enrollableCount})
            }
        )

        if(!lessonSpacesUpdateCount) throw Error(`failed to update spaces for "${name}" lesson after enrolment processing.`) 
    }

    const {modifiedCount: orderUpdateCount} = await _CollectionsManager.collection("orders").updateOne(
        mongoHelper.MatchBuilder<OrderEntity>({_id: new ObjectId(orderId)}),

        {
            $set: mongoHelper.UpdateBuilder<OrderEntity>({status: "completed"})
        }
    )

    if(!orderUpdateCount) throw Error("failed to update order after process")

    ANALYTICS_TRIGGER_SUBSCRITION.next()
}