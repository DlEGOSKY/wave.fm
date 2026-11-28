import { NextRequest, NextResponse } from 'next/server'
import { cache } from '@/lib/cache'
import { ApiError } from '@/lib/errors'
import { errorResponse, limitRequest } from '@/lib/server-http'
async function lookup(artist: string, title: string) {
  const urls = [
    `https://lrclib.net/api/get?${new URLSearchParams({ artist_name: artist, track_name: title })}`,
    `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
  ]
  let unavailable = false
  for (const [index, url] of urls.entries()) {
    try {
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
      if (response.status === 404) continue
      if (!response.ok) { unavailable = true; continue }
      const data = await response.json()
      const raw = index === 0 ? data.plainLyrics ?? data.syncedLyrics : data.lyrics
      if (typeof raw !== 'string' || !raw.trim()) continue
      const lyrics = raw.replace(/\[\d{2}:\d{2}\.\d{2,3}\]/g, '').trim()
      return { lyrics, source: index === 0 ? 'lrclib' : 'lyrics.ovh' }
    } catch { unavailable = true }
  }
  if (unavailable) throw new ApiError('LYRICS_UNAVAILABLE', 'El proveedor de letras no está disponible. Inténtalo de nuevo más tarde.', 503)
  throw new ApiError('LYRICS_NOT_FOUND', 'No se encontraron letras para esta canción. Los mixes e instrumentales pueden no tener letra.', 404)
}
export async function GET(request: NextRequest) {
  const artist = request.nextUrl.searchParams.get('artist')?.trim()
  const title = request.nextUrl.searchParams.get('title')?.trim()
  if (!artist || !title || artist.length > 200 || title.length > 200) return NextResponse.json({ error: 'artist y title deben tener entre 1 y 200 caracteres.' }, { status: 400 })
  const limited = limitRequest(request)
  if (limited) return limited
  try {
    const result = await cache.remember(`lyrics:${artist.toLowerCase()}:${title.toLowerCase()}`, 86400, () => lookup(artist, title))
    return NextResponse.json({ ...result.data, fromCache: result.fromCache })
  } catch (error) { return errorResponse(error) }
}
