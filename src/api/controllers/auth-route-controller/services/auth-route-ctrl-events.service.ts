import { EventHandler } from "../../../../abs-classes/event-handler/event-handler.class.js";
import { AUTH_EVF_profileImageHandler, type ProfileImageEventManagerParam } from "../event-functions/profile-image-management.ev-func.js";
import { AUTH_EVF_userRoleAssignment, type UserRoleAssignmentEventParam } from "../event-functions/user-role-assignment.ev-func.js";

class AuthRouteCTRLEventservice extends EventHandler {
    private readonly USER_PROFILE_iMAGE_MANAGEMENT = "user-profile-image-management-event"

    private readonly USER_ROLE_ASSIGNMENT_EVENT_KEY = "user-role-assignment-event"
    
    protected ListenAll(): void {
        this.ListenFor(this.USER_PROFILE_iMAGE_MANAGEMENT, AUTH_EVF_profileImageHandler)

        this.ListenFor(this.USER_ROLE_ASSIGNMENT_EVENT_KEY, AUTH_EVF_userRoleAssignment)
    }

    triggerUserProfileImageSaveEvent = (param: ProfileImageEventManagerParam) => this.Trigger(this.USER_PROFILE_iMAGE_MANAGEMENT, param, "absolute")

    triggerUserRoleAssignmentEvent = (param: UserRoleAssignmentEventParam) => this.Trigger(this.USER_ROLE_ASSIGNMENT_EVENT_KEY, param, "absolute")
}

export const _AuthRouteCTRLEventService = new AuthRouteCTRLEventservice("AuthControllerEventsHandler")
