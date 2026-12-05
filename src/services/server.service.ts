import { CacheManager } from "../abs-classes/cache-handler/cache-handler.class.js";
import { TIME_CONSTANT } from "../constants/time-in-seconds.const.js";
import type { AccountEntity } from "../global-types/mongo-entity.types.js";

const { DAY } = TIME_CONSTANT

class MainServerService extends CacheManager {

    protected namespace: string = "server";

    get HTTP_PREFIX () {
        const {ENV} = process.env

        if(ENV == "development") return "http://"

        else return "https://"
    }

    get PRIMARY_FRONTEND_URL () {
        const {PRIMARY_FRONTEND_DOMAIN} = process.env

        return `${this.HTTP_PREFIX}${PRIMARY_FRONTEND_DOMAIN}`
    }

    get SERVER_URL () {
        const {SERVER_DOMAIN} = process.env

        return `${this.HTTP_PREFIX}${SERVER_DOMAIN}`
    }

    CACHED_ONLINE_ACCOUNTS = this.SingleKeyCollection<AccountEntity>("online-users", DAY * 7)
}

export const _MainServerService = new MainServerService()