import type { Account } from "@shared/entities/account.entity.js";
import type { EntityBase } from "@shared/entities/common/entity-base.js";
import type { ProductRelationship } from "@shared/entities/common/product-relationship.js";
import type { Enrollment } from "@shared/entities/enrolment.entity.js";
import type { Media } from "@shared/entities/media.entity.js";
import type { Order } from "@shared/entities/order-entity.js";
import type { Product } from "@shared/entities/product.entity.js";
import type { TeacherLesson } from "@shared/entities/teacher-lesson.entity.js";
import type { User } from "@shared/entities/user.entity.js";
import type { ObjectId } from "mongodb";

interface Entity<ID = ObjectId> extends EntityBase<ID> {
    _id: ID
} 

export type UserEntity = User & Entity

export type AccountEntity = Account<ObjectId> & Entity

export type MediaEntity = Media & Entity

export type ProductEntity = Product<ObjectId> & Entity

export type EnrollmentEntity = Enrollment<ObjectId> & Entity & ProductRelationship<ObjectId>

export type TeacherLessonEntity = TeacherLesson<ObjectId> & Entity & ProductRelationship<ObjectId>

export type OrderEntity = Order<ObjectId> & Entity