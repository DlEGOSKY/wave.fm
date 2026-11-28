interface CacheEntry<T> { data: T; expiresAt: number }
export class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>()
  private pending = new Map<string, Promise<unknown>>()
  constructor(private limit = 128) {}
  get<T>(key: string): T | null {
    const entry = this.store.get(key)
    if (!entry) return null
    if (Date.now() >= entry.expiresAt) { this.store.delete(key); return null }
    return entry.data as T
  }
  set<T>(key: string, data: T, ttlSeconds: number) {
    this.purgeExpired()
    this.store.delete(key)
    while (this.store.size >= this.limit) this.store.delete(this.store.keys().next().value!)
    this.store.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 })
  }
  async remember<T>(key: string, ttl: number, load: () => Promise<T>, canCache: (data: T) => boolean = () => true) {
    const cached = this.get<T>(key)
    if (cached !== null) return { data: cached, fromCache: true }
    let pending = this.pending.get(key) as Promise<T> | undefined
    if (!pending) {
      if (this.pending.size >= this.limit) throw new Error('Too many pending requests')
      pending = load().then(data => { if (canCache(data)) this.set(key, data, ttl); return data })
      this.pending.set(key, pending)
    }
    try { return { data: await pending, fromCache: false } }
    finally { if (this.pending.get(key) === pending) this.pending.delete(key) }
  }
  purgeExpired() {
    for (const [key, entry] of this.store) if (Date.now() >= entry.expiresAt) this.store.delete(key)
  }
}
// Per process only. Production across instances requires shared caching/rate limits.
export const cache = new MemoryCache()
export const CACHE_TTL = { wave: 1800, search: 3600, related: 900 } as const
