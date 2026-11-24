import { EventHandler } from "../../../../abs-classes/event-handler/event-handler.class.js";
import { AUTH_EVF_profileImageHandler, type ProfileImageEventManagerParam } from "../event-functions/profile-image-management.ev-func.js";

class AuthRouteCTRLEventservice extends EventHandler {
    private readonly USER_PROFILE_iMAGE_MANAGEMENT = "user-profile-image-management-event"
    
    protected ListenAll(): void {
        this.ListenFor(this.USER_PROFILE_iMAGE_MANAGEMENT, AUTH_EVF_profileImageHandler)
    }

    triggerUserRoleAssignmentEvent = (param: ProfileImageEventManagerParam) => this.Trigger(this.USER_PROFILE_iMAGE_MANAGEMENT, param)
}

export const _AuthRouteCTRLEventService = new AuthRouteCTRLEventservice("AuthControllerEventsHandler")