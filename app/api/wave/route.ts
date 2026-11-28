import { NextRequest, NextResponse } from 'next/server'
import { getWaveById } from '@/lib/waves'
import { buildWavePlaylist } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { errorResponse, limitRequest } from '@/lib/server-http'
import { ApiError } from '@/lib/errors'
import { getEditorialWave, parseSessionOptions, sessionKey } from '@/lib/wave-sessions'
import { loadEditorialPlaylist } from '@/lib/editorial-catalog'
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id es requerido.' }, { status: 400 })
  const wave = getWaveById(id)
  if (!wave) return NextResponse.json({ error: 'Wave no encontrada.' }, { status: 404 })
  const limited = limitRequest(request)
  if (limited) return limited
  const profile = getEditorialWave(id)
  const options = parseSessionOptions(request.nextUrl.searchParams)
  try {
    const result = await cache.remember(`wave:${sessionKey(id, options)}`, CACHE_TTL.wave, async () => {
      if (profile) return loadEditorialPlaylist(profile, options)
      const playlist = await buildWavePlaylist(wave.query)
      if (!playlist.tracks.length) throw new ApiError('NO_RESULTS', 'No se encontraron canciones para esta wave. Prueba otra o reintenta.', 404)
      return playlist
    }, data => !data.partial)
    return NextResponse.json({ ...result.data, wave, options, fromCache: result.fromCache })
  } catch (error) { return errorResponse(error) }
}
