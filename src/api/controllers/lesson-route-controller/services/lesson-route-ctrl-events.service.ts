import { EventHandler } from "../../../../abs-classes/event-handler/event-handler.class.js";
import { LESSON_EVF_lessonImageSaveHandler, type LessosnImageEventManagerParam } from "../event-functions/lesson-image-save-handler.ev-func.js";
import { LESSON_EVF_lessonImageUpdateHandler } from "../event-functions/lesson-image-update-handler.ev.js";

class LessonRouteCTRLEventservice extends EventHandler {
    private readonly LESSON_IMAGE_SAVE_EVENT_KEY = "lesson-image-save-event"

    private readonly LESSON_IMAGE_UPDATE_EVENT_KEY= "lesson-image-update-event"
    
    protected ListenAll(): void {
        this.ListenFor(this.LESSON_IMAGE_SAVE_EVENT_KEY, LESSON_EVF_lessonImageSaveHandler)

        this.ListenFor(this.LESSON_IMAGE_UPDATE_EVENT_KEY, LESSON_EVF_lessonImageUpdateHandler)
    }

    triggerLessonImageSaveEvent = (param: LessosnImageEventManagerParam) => this.Trigger(this.LESSON_IMAGE_SAVE_EVENT_KEY, param)

    triggerLessonImageUpdateEvent = (param: LessosnImageEventManagerParam) => this.Trigger(this.LESSON_IMAGE_UPDATE_EVENT_KEY, param)
}

export const _LessonRouteCTRLEventservice = new LessonRouteCTRLEventservice("LessonRouteCTRLEventservice")
