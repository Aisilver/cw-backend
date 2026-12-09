import { EventHandler } from "../../../../abs-classes/event-handler/event-handler.class.js";
import { LESSON_EVF_lessonImageHandler, type LessosnImageEventManagerParam } from "../event-functions/lesson-image-management.ev-func.js";

class LessonRouteCTRLEventservice extends EventHandler {
    private readonly LESSON_IMAGE_MANAGEMENT = "lesson-image-management-event"
    
    protected ListenAll(): void {
        this.ListenFor(this.LESSON_IMAGE_MANAGEMENT, LESSON_EVF_lessonImageHandler)
    }

    triggerLessonImageSaveEvent = (param: LessosnImageEventManagerParam) => this.Trigger(this.LESSON_IMAGE_MANAGEMENT, param, "absolute")
}

export const _LessonRouteCTRLEventservice = new LessonRouteCTRLEventservice("LessonRouteCTRLEventservice")
