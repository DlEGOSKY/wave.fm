// === app/api/search/route.ts ===
// Proxy de búsqueda libre a YouTube Data API.
// Usado para búsquedas manuales del usuario (barra de búsqueda).
//
// GET /api/search?q=synthwave+night
// → { tracks: Track[] }
//
// Caché: 1 hora por query (normalizada a lowercase sin espacios extra)
// Costo de cuota: ~101 unidades por búsqueda única

import { NextRequest, NextResponse } from 'next/server'
import { searchVideos } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { Track } from '@/types/wave'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')?.trim()
  const maxResults = Math.min(
    parseInt(searchParams.get('max') ?? '10', 10),
    20  // límite máximo que permitimos — protege la cuota
  )

  if (!query || query.length < 2) {
    return NextResponse.json(
      { error: 'El parámetro q debe tener al menos 2 caracteres' },
      { status: 400 }
    )
  }

  // Normalizamos la clave de caché para que "lo fi" y "lo-fi" compartan resultado
  const cacheKey = `search:${query.toLowerCase().replace(/\s+/g, ' ')}:${maxResults}`
  const cached = cache.get<Track[]>(cacheKey)
  if (cached) {
    return NextResponse.json({ tracks: cached, fromCache: true })
  }

  try {
    const tracks = await searchVideos(query, maxResults)
    cache.set(cacheKey, tracks, CACHE_TTL.search)

    return NextResponse.json({ tracks, fromCache: false })
  } catch (error) {
    console.error(`Error en búsqueda "${query}":`, error)

    const message = error instanceof Error ? error.message : 'Error desconocido'
    const isQuotaError = message.includes('403') || message.includes('quota')

    return NextResponse.json(
      { error: isQuotaError ? 'Cuota de YouTube agotada.' : 'Error en la búsqueda' },
      { status: isQuotaError ? 429 : 500 }
    )
  }
}
