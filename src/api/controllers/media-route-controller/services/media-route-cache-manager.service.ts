import type { Media } from "@shared/entities/media.entity.js";
import { CacheManager } from "../../../../abs-classes/cache-handler/cache-handler.class.js";
import { TIME_CONSTANT } from "../../../../constants/time-in-seconds.const.js";

const {HOUR} = TIME_CONSTANT

class MediaRouteControllerCachemanager extends CacheManager {
    protected namespace: string = "media";
    
    TEMP_FILES_META = this.SingleKeyItem<Media>("temp-files", HOUR)
}

export const _MediaRouteControllerCachemanager = new MediaRouteControllerCachemanager()