import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { LESSON_RF_createLesson } from "./route-functions/create-lesson.r-func.js";
import { LESSON_RF_updateLesson } from "./route-functions/update-lesson.r-func.js";

class LessonRouteController extends RouteController {
    protected routeBaseUri: string = "lesson";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/").post(LESSON_RF_createLesson)

        this.Router.route("/:lessonId").put(LESSON_RF_updateLesson)
    }
}

export const _LessonRouteController = new LessonRouteController("LessonRouteController", {useJwtMiddleware: true})