// === app/api/lyrics/route.ts ===
// ACTUALIZADO — usa lrclib.net que tiene mejor cobertura latina
// Fallback a lyrics.ovh si lrclib no encuentra

import { NextRequest, NextResponse } from 'next/server'
import { cache } from '@/lib/cache'

const LYRICS_TTL = 60 * 60 * 24

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const artist = searchParams.get('artist')?.trim()
  const title  = searchParams.get('title')?.trim()

  if (!artist || !title) {
    return NextResponse.json({ error: 'artist y title son requeridos' }, { status: 400 })
  }

  const cacheKey = `lyrics2:${artist.toLowerCase()}:${title.toLowerCase()}`
  const cached = cache.get<string>(cacheKey)
  if (cached) {
    return NextResponse.json({ lyrics: cached, fromCache: true })
  }

  // Intento 1: lrclib.net — mejor cobertura, especialmente para español/latino
  try {
    const url = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { 'User-Agent': 'WaveFM/1.0' },
      signal: AbortSignal.timeout(5000),
    })

    if (res.ok) {
      const data = await res.json()
      // lrclib devuelve plainLyrics (sin timestamps) o syncedLyrics (con [mm:ss])
      const raw = data.plainLyrics ?? data.syncedLyrics
      if (raw) {
        // Limpiar timestamps si vienen de syncedLyrics: "[00:12.50] texto"
        const cleaned = raw
          .replace(/\[\d{2}:\d{2}\.\d{2,3}\]/g, '')
          .replace(/\r\n/g, '\n')
          .trim()

        cache.set(cacheKey, cleaned, LYRICS_TTL)
        return NextResponse.json({ lyrics: cleaned, source: 'lrclib' })
      }
    }
  } catch {
    // lrclib falló — intentar fallback
  }

  // Intento 2: lyrics.ovh como fallback
  try {
    const url2 = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
    const res2 = await fetch(url2, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })

    if (res2.ok) {
      const data2 = await res2.json()
      if (data2.lyrics) {
        const cleaned = data2.lyrics.replace(/\r\n/g, '\n').trim()
        cache.set(cacheKey, cleaned, LYRICS_TTL)
        return NextResponse.json({ lyrics: cleaned, source: 'lyrics.ovh' })
      }
    }
  } catch {
    // Ambos fallaron
  }

  return NextResponse.json({ error: 'Letras no encontradas' }, { status: 404 })
}