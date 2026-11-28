import { NextRequest, NextResponse } from 'next/server'
import { buildWavePlaylist } from '@/lib/youtube'
import { cache } from '@/lib/cache'
import { errorResponse, limitRequest } from '@/lib/server-http'
import { ApiError } from '@/lib/errors'
const GENRES: Record<string, string> = { global: 'popular music', latino: 'latin pop reggaeton', hiphop: 'hip hop rap', pop: 'pop music', electronic: 'electronic house music', rock: 'alternative rock' }
export async function GET(request: NextRequest) {
  const genre = request.nextUrl.searchParams.get('genre') ?? 'global'
  if (!Object.hasOwn(GENRES, genre)) return NextResponse.json({ error: 'Género inválido.' }, { status: 400 })
  const limited = limitRequest(request)
  if (limited) return limited
  try {
    const year = new Date().getUTCFullYear()
    const result = await cache.remember(`genres:${genre}:${year}`, 7200, async () => {
      const data = await buildWavePlaylist([`${GENRES[genre]} ${year}`, `${GENRES[genre]} songs`])
      if (!data.tracks.length) throw new ApiError('NO_RESULTS', 'No se encontraron canciones. Reintenta más tarde.', 404)
      return { ...data, tracks: data.tracks.slice(0, 20) }
    }, data => !data.partial)
    return NextResponse.json({ ...result.data, genre, fromCache: result.fromCache, ranking: false })
  } catch (error) { return errorResponse(error) }
}
