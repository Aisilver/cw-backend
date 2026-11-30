import { _RedisManger } from "../../classes/redis-manager/redis-manager.js"

export abstract class CacheManager {

    protected abstract namespace: string

    protected SingleKeyItem <Item> (primaryKey: string, ttl: number) {
        const itemBaseKey = _RedisManger.makeGroupedKey(this.namespace, primaryKey),

        keyBuilder = (key: string) => _RedisManger.makeGroupedKey(itemBaseKey, key)

        return {
            get: (key: string) => _RedisManger.get<Item>(keyBuilder(key)),

            set: (item: Item, key: string) => _RedisManger.set(keyBuilder(key), item, ttl),

            delete: (key: string) => _RedisManger.delete(keyBuilder(key)),

            exists: (key: string) => _RedisManger.delete(keyBuilder(key))
        }
    }

    protected SingleKeyCollection <Item>(collection_cache_key_name: string, ttl: number) {
        
        const collection_key = _RedisManger.makeGroupedKey(this.namespace, collection_cache_key_name),

        findInCollection = <Item> (key: string, predicate: (item: Item) => boolean) => {
            const collectionItems = _RedisManger.get<Item[]>(key) ?? []
                
            return {
                collectionItems,
            
                itemIndex: collectionItems.findIndex(item => predicate(item)),
            }
        }

        return {
            set: (items: Item[]) => _RedisManger.set(collection_key, items, ttl),
            
            get: () => _RedisManger.get<Item[]>(collection_key),
            
            add: async (item: Item) => {
                const savedItems = _RedisManger.get<Item[]>(collection_key) ?? []
                    
                savedItems.push(item)

                _RedisManger.set(collection_key, savedItems, ttl)
            },

            findAndPop: async (predicate: (item: Item) => boolean) => {
                const {collectionItems, itemIndex} = findInCollection(collection_key, predicate)

                if(itemIndex < 0) return undefined

                const foundItem = collectionItems[itemIndex]

                collectionItems.splice(itemIndex, 1)

                _RedisManger.set(collection_key, collectionItems, ttl)

                return foundItem
            },

            findAndReplace: async (predicate: (item: Item) => boolean, ...newItems: Item[]) => {
                const {collectionItems, itemIndex} = findInCollection(collection_key, predicate)

                if(itemIndex < 0) return

                collectionItems.splice(itemIndex, 1, ...newItems) 

                _RedisManger.set(collection_key, collectionItems, ttl)
            },

            find: async (predicate: (item: Item) => boolean) => {
                const list = _RedisManger.get<Item[]>(collection_key) ?? []
                
                for (const element of list) {
                    if(predicate(element)) return element
                }

                return null
            },

            exists: () => _RedisManger.exists(collection_key),

            delete: () => _RedisManger.delete(collection_key)
        }
    }
}