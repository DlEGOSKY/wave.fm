// === app/api/lyrics/route.ts ===
// Proxy a lyrics.ovh — API pública gratuita, sin key.
// GET /api/lyrics?artist=Daddy+Yankee&title=Gasolina

import { NextRequest, NextResponse } from 'next/server'
import { cache } from '@/lib/cache'

const LYRICS_TTL = 60 * 60 * 24 // 24 horas

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const artist = searchParams.get('artist')?.trim()
  const title  = searchParams.get('title')?.trim()

  if (!artist || !title) {
    return NextResponse.json({ error: 'artist y title son requeridos' }, { status: 400 })
  }

  const cacheKey = `lyrics:${artist.toLowerCase()}:${title.toLowerCase()}`
  const cached = cache.get<string>(cacheKey)
  if (cached) {
    return NextResponse.json({ lyrics: cached, fromCache: true })
  }

  try {
    const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })

    if (!res.ok) {
      return NextResponse.json({ error: 'Letras no encontradas' }, { status: 404 })
    }

    const data = await res.json()
    if (!data.lyrics) {
      return NextResponse.json({ error: 'Letras no disponibles' }, { status: 404 })
    }

    const cleaned = data.lyrics
      .replace(/\r\n/g, '\n')
      .replace(/^\n+/, '')
      .trim()

    cache.set(cacheKey, cleaned, LYRICS_TTL)
    return NextResponse.json({ lyrics: cleaned })
  } catch {
    return NextResponse.json({ error: 'No se pudieron cargar las letras' }, { status: 503 })
  }
}