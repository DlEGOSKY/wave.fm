// === app/api/charts/route.ts ===
// Construye un chart dinámico buscando los trending de cada género.
// GET /api/charts?genre=pop
// Caché: 2 horas

import { NextRequest, NextResponse } from 'next/server'
import { searchVideos } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { Track } from '@/types/wave'

const CHART_QUERIES: Record<string, string[]> = {
  global:    ['top hits 2024 playlist', 'billboard hot 100 2024', 'most popular songs 2024'],
  latino:    ['reggaeton hits 2024', 'latin pop 2024 top', 'trap latino hits 2024'],
  hiphop:    ['hip hop hits 2024', 'rap songs 2024 top', 'trending rap 2024'],
  pop:       ['pop hits 2024', 'top pop songs 2024', 'popular music 2024'],
  electronic:['electronic music 2024 hits', 'EDM top songs 2024', 'house music hits 2024'],
  rock:      ['rock hits 2024', 'alternative rock 2024', 'rock songs 2024'],
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const genre = searchParams.get('genre') ?? 'global'

  const queries = CHART_QUERIES[genre] ?? CHART_QUERIES.global
  const cacheKey = `charts:${genre}`
  const cached = cache.get<Track[]>(cacheKey)
  if (cached) return NextResponse.json({ tracks: cached, genre, fromCache: true })

  try {
    // Buscar con las 3 queries en paralelo, 7 resultados cada una
    const results = await Promise.allSettled(
      queries.map(q => searchVideos(q, 7))
    )

    const tracks: Track[] = []
    for (const r of results) {
      if (r.status === 'fulfilled') tracks.push(...r.value)
    }

    // Deduplicar por ID
    const unique = Array.from(new Map(tracks.map(t => [t.id, t])).values())
      .slice(0, 20) // Top 20

    cache.set(cacheKey, unique, 2 * 60 * 60) // 2 horas
    return NextResponse.json({ tracks: unique, genre, fromCache: false })
  } catch (error) {
    return NextResponse.json({ error: 'Error cargando charts' }, { status: 500 })
  }
}