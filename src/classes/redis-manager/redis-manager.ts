import { TIME_CONSTANT } from "../../constants/time-in-seconds.const.js"

const { DAY } = TIME_CONSTANT

export class RedisManager {
    private REDIS = new Map<string, string>()

    private CacheDeleteTimeoutMap = new Map<string, NodeJS.Timeout>()

    set(key: string, value: any, ttlSeconds: number = DAY) {
        const seralize = typeof value == "string" ? value : JSON.stringify(value)
        
        this.REDIS.set(key, seralize)

        this.deleteCachedDataByTimeout(key, ttlSeconds)
    }

    get<T = unknown>(key: string){
        const data = this.REDIS.get(key)

        if(!data) return null

        else{
            try {
                return JSON.parse(data) as T
            } catch {
                return data as T
            }
        }
    }

    makeGroupedKey(mainKey: string, ...keys: string[]){
        if(keys.length > 1)
            return `${mainKey}:${keys.join(":")}`
        else if(keys.length == 1)
            return `${mainKey}:${keys[0]}`
        else
            throw Error(`keys must be more than or equal to one, got ${keys.length} keys`)       
    }

    delete (key: string) {
        this.REDIS.delete(key)
    }

    exists (key: string): boolean {
        return this.REDIS.has(key)
    }

    private deleteCachedDataByTimeout (cacheKey: string, ttl: number) {
        clearTimeout(this.CacheDeleteTimeoutMap.get(cacheKey))

        this.CacheDeleteTimeoutMap.set(cacheKey, setTimeout(() => this.delete(cacheKey), (ttl * 1000)))
    }
}

export const _RedisManger = new RedisManager()