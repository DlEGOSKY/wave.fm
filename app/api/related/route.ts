// === app/api/related/route.ts ===
// Obtiene videos relacionados al track actual para extender la cola.
// Se llama desde useWaveQueue cuando la cola llega a la mitad —
// el usuario nunca percibe el límite: la wave es infinita.
//
// GET /api/related?videoId=dQw4w9WgXcQ
// → { tracks: Track[] }
//
// Caché: 15 minutos por videoId
// Costo de cuota: ~101 unidades

import { NextRequest, NextResponse } from 'next/server'
import { getRelatedVideos } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { Track } from '@/types/wave'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const videoId = searchParams.get('videoId')

  if (!videoId) {
    return NextResponse.json(
      { error: 'Parámetro videoId es requerido' },
      { status: 400 }
    )
  }

  // Validación básica del formato de video ID de YouTube (11 caracteres alfanuméricos)
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return NextResponse.json(
      { error: 'videoId inválido' },
      { status: 400 }
    )
  }

  const cacheKey = `related:${videoId}`
  const cached = cache.get<Track[]>(cacheKey)
  if (cached) {
    return NextResponse.json({ tracks: cached, fromCache: true })
  }

  try {
    const tracks = await getRelatedVideos(videoId)
    cache.set(cacheKey, tracks, CACHE_TTL.related)

    return NextResponse.json({ tracks, fromCache: false })
  } catch (error) {
    console.error(`Error obteniendo relacionados para ${videoId}:`, error)

    const message = error instanceof Error ? error.message : 'Error desconocido'
    const isQuotaError = message.includes('403') || message.includes('quota')

    return NextResponse.json(
      { error: isQuotaError ? 'Cuota de YouTube agotada.' : 'Error al obtener relacionados' },
      { status: isQuotaError ? 429 : 500 }
    )
  }
}
