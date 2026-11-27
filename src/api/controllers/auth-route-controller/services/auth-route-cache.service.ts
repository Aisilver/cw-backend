import { CacheManager } from "../../../../abs-classes/cache-handler/cache-handler.class.js";
import { TIME_CONSTANT } from "../../../../constants/time-in-seconds.const.js";

const {WEEK} = TIME_CONSTANT

class AuthControllerCacheService extends CacheManager {
    protected namespace: string = "auth-ctrl";

    REFRESH__TOKENS = this.SingleKeyItem<string>("refresh-tokens", WEEK)
}

export const _AuthControllerCacheService = new AuthControllerCacheService()