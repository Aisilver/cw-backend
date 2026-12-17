import type { Roles } from "@shared/common/roles-type.js"
import { ObjectId, type InsertOneResult } from "mongodb"
import { _CollectionsManager } from "../../../../database/classes/collections-manager.class.js"

export type UserRoleAssignmentEventParam = {
    accountId: ObjectId, 
    role: Roles
}

export async function AUTH_EVF_userRoleAssignment (param: UserRoleAssignmentEventParam) {
    const {accountId, role} = param

    let insertResult!: InsertOneResult

    switch(role as Roles) {
        case "parent": insertResult = await _CollectionsManager.collection("parents").insertOne({accountId: accountId, createdAt: new Date()})
            break
        case "student": insertResult = await _CollectionsManager.collection("students").insertOne({accountId: accountId, createdAt: new Date()})
            break
        case "teacher": insertResult = await _CollectionsManager.collection("teachers").insertOne({accountId: accountId, createdAt: new Date()})
            break
    }

    const {insertedId: insertedRoleId} = insertResult

    const {matchedCount, modifiedCount} = await _CollectionsManager.collection("accounts").updateOne(
        {_id: new ObjectId(accountId)},

        {$set: {
            ...(role == "student" &&  {studentId: insertedRoleId}),

            ...(role == "parent" &&  {parentId: insertedRoleId}),
            
            ...(role == "teacher" &&  {teacherId: insertedRoleId}),
        }}
    )

    if(!matchedCount || !modifiedCount) throw Error("Failed to update account")
}