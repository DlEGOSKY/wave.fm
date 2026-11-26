import { NextRequest, NextResponse } from 'next/server'
import { getWaveById } from '@/lib/waves'
import { buildWavePlaylist } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { errorResponse, limitRequest } from '@/lib/server-http'
import { ApiError } from '@/lib/errors'
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id es requerido.' }, { status: 400 })
  const wave = getWaveById(id)
  if (!wave) return NextResponse.json({ error: 'Wave no encontrada.' }, { status: 404 })
  const limited = limitRequest(request)
  if (limited) return limited
  try {
    const result = await cache.remember(`wave:${id}`, CACHE_TTL.wave, async () => {
      const playlist = await buildWavePlaylist(wave.query)
      if (!playlist.tracks.length) throw new ApiError('NO_RESULTS', 'No se encontraron canciones para esta wave. Prueba otra o reintenta.', 404)
      return playlist
    }, data => !data.partial)
    return NextResponse.json({ ...result.data, wave, fromCache: result.fromCache })
  } catch (error) { return errorResponse(error) }
}
