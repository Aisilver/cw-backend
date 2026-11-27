import { CacheManager } from "../abs-classes/cache-handler/cache-handler.class.js";
import { TIME_CONSTANT } from "../constants/time-in-seconds.const.js";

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

    CACHED_ACCOUNTS = this.SingleKeyCollection<string>("online-users", DAY * 7)

    CLIENT_ENCRYPTION_PUBLIC_KEYS = this.SingleKeyItem<string>("client-enc-pub-keys", DAY)
}

export const _MainServerService = new MainServerService()
