// === app/api/wave/route.ts ===
import { NextRequest, NextResponse } from 'next/server'
import { getWaveById } from '@/lib/waves'
import { buildWavePlaylist } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { Track } from '@/types/wave'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const waveId = searchParams.get('id')

  if (!waveId) {
    return NextResponse.json({ error: 'Parámetro id es requerido' }, { status: 400 })
  }

  const wave = getWaveById(waveId)
  if (!wave) {
    return NextResponse.json({ error: `Wave "${waveId}" no encontrada` }, { status: 404 })
  }

  // DEBUG — verificar que la key llega al servidor
  const apiKey = process.env.YOUTUBE_API_KEY
  if (!apiKey) {
    return NextResponse.json({
      error: 'YOUTUBE_API_KEY no encontrada en el servidor',
      debug: 'La variable de entorno no está disponible'
    }, { status: 500 })
  }

  const cacheKey = `wave:${waveId}`
  const cached = cache.get<Track[]>(cacheKey)
  if (cached) {
    return NextResponse.json({ tracks: cached, wave, fromCache: true })
  }

  try {
    const tracks = await buildWavePlaylist(wave.query)

    if (tracks.length === 0) {
      return NextResponse.json({ error: 'No se encontraron tracks para esta wave' }, { status: 503 })
    }

    cache.set(cacheKey, tracks, CACHE_TTL.wave)
    return NextResponse.json({ tracks, wave, fromCache: false })
  } catch (error) {
    // Loguear el error completo para debug
    const message = error instanceof Error ? error.message : String(error)
    console.error('ERROR en /api/wave:', message)

    return NextResponse.json({
      error: message,
      debug: 'Ver terminal del servidor para más detalles'
    }, { status: 503 })
  }
}