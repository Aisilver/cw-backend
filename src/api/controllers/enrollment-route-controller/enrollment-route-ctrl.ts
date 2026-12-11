import { RouteController } from "../../../abs-classes/route-controller/route-controller.class.js";
import { ENROLMENT_RF_getLessonAvailablity } from "./route-functions/get-lesson-availability.r-func.js";

class EnrollmentRouteController extends RouteController {
    protected routeBaseUri: string = "enrolment";

    protected RegisterRoutes(): Promise<void> | void {
        this.Router.route("/:lessonId").get(ENROLMENT_RF_getLessonAvailablity)
    }
}

export const _EnrollmentRouteController = new EnrollmentRouteController("EnrollmentRouteController", {useJwtMiddleware: true})