import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { LESSON_RF_createLesson } from "./route-functions/create-lesson.r-func.js";
import { LESSON_RF_getLesson } from "./route-functions/get-lesson.r-func.js";
import { LESSON_RF_getlessons } from "./route-functions/get-lessons.r-fun.js";
import { LESSON_RF_getMyEnrollments } from "./route-functions/get-my-enrollments.r-func.js";
import { LESSON_RF_getMyTeacherLessons } from "./route-functions/get-my-teacher-lessons.r-func.js";
import { LESSON_FR_teachLesson } from "./route-functions/teach-lesson.r-func.js";
import { LESSON_RF_updateLesson } from "./route-functions/update-lesson.r-func.js";
import { LESSON_RF_verifyLessonName } from "./route-functions/verify-lesson-name.r-func.js";

class LessonRouteController extends RouteController {
    protected routeBaseUri: string = "lessons";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/").post(LESSON_RF_createLesson)

        this.Router.route("/").get(LESSON_RF_getlessons)
        
        this.Router.route("/:lessonId").get(LESSON_RF_getLesson)

        this.Router.route("/:lessonId").put(LESSON_RF_updateLesson)

        this.Router.route("/verify-lesson-name/:lessonName").get(LESSON_RF_verifyLessonName)
    
        this.Router.route("/my-enrolments/:studentId").get(LESSON_RF_getMyEnrollments)
    
        this.Router.route("/my-teacher-lessons/:teacherId").get(LESSON_RF_getMyTeacherLessons)

        this.Router.route("/teach-lesson/:lessonId").get(LESSON_FR_teachLesson)
    }
}

export const _LessonRouteController = new LessonRouteController("LessonRouteController", {useJwtMiddleware: true})