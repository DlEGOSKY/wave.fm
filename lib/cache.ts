// === lib/cache.ts ===
// Caché en memoria del proceso servidor.
// Con 10,000 unidades diarias de YouTube Data API hay que ser eficiente.
// Esta caché evita llamadas repetidas para las mismas queries.
//
// TTL por endpoint:
//   /api/wave    → 30 minutos (la playlist de una wave no cambia tan rápido)
//   /api/search  → 1 hora     (resultados de búsqueda son estables)
//   /api/related → 15 minutos (videos relacionados pueden variar más)
//
// IMPORTANTE: esta caché vive en el proceso de Node.js —
// en Vercel (serverless) cada instancia tiene su propia caché.
// Para producción de alta escala se usaría Redis, pero para uso
// personal con Vercel Hobby es más que suficiente.

interface CacheEntry<T> {
  data: T
  expiresAt: number  // epoch ms
}

class MemoryCache {
  private store = new Map<string, CacheEntry<unknown>>()

  get<T>(key: string): T | null {
    const entry = this.store.get(key)
    if (!entry) return null

    // Si expiró, lo eliminamos y devolvemos null
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }

    return entry.data as T
  }

  set<T>(key: string, data: T, ttlSeconds: number): void {
    this.store.set(key, {
      data,
      expiresAt: Date.now() + ttlSeconds * 1000,
    })
  }

  // Limpia entradas expiradas — se puede llamar periódicamente si la caché crece mucho
  purgeExpired(): void {
    const now = Date.now()
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key)
      }
    }
  }
}

// Singleton — una sola instancia por proceso de Node.js
export const cache = new MemoryCache()

// TTLs en segundos por endpoint
export const CACHE_TTL = {
  wave:    30 * 60,  // 30 minutos
  search:  60 * 60,  // 1 hora
  related: 15 * 60,  // 15 minutos
} as const
