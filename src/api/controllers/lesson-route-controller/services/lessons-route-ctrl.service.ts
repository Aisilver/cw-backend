import type { GetLessonQueryMap } from "@shared/routes/lesson-route/common/get-lesson-query-map.type.js";
import type { Document } from "mongodb";
import { MongoHelper } from "../../../../classes/mongo-helper/mongo-helper.class.js";
import type { ProductEntity, MediaEntity, EnrollmentEntity, TeacherLessonEntity } from "../../../../global-types/mongo-entity.types.js";

class LessonsRouteControllerService {
    private mongoHelper = new MongoHelper()

    lessonLookupOperationsPipeline (opts: GetLessonQueryMap): Document [] {
        const {include_enrollments, include_teacherLessons} = opts, 
        
        operation: Document[] = [
            {
                $lookup: this.mongoHelper.LookUpBuilder<ProductEntity, MediaEntity>({
                    from: "medias",
                    localField: "productImgId",
                    foreignField: "_id",
                    as: "productImg"
                })
            }, {
                $unwind: this.mongoHelper.UnwindBuilder<ProductEntity>("productImg")
            }
        ]

        if(include_enrollments) {
            const enrollmentsOpreation: Document[] = [
                {
                    $lookup: this.mongoHelper.LookUpBuilder<ProductEntity, EnrollmentEntity>({
                        from: "enrollments",
                        localField: "_id",
                        foreignField: "productId",
                        as: "enrollments"
                    })
                }
            ]

            operation.push(...enrollmentsOpreation)
        }


        if(include_teacherLessons) {
            const teacherLessonsOperation: Document[] = [
                {
                    $lookup: this.mongoHelper.LookUpBuilder<ProductEntity, TeacherLessonEntity>({
                        from: "teacherLessons",
                        localField: "_id",
                        foreignField: "productId",
                        as: "teacherLessons"
                    })
                }
            ]

            operation.push(...teacherLessonsOperation)
        }
         
        return operation
    }
}

export const _LessonsRouteControllerService = new LessonsRouteControllerService()