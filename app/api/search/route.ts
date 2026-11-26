import { NextRequest, NextResponse } from 'next/server'
import { searchVideos } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { errorResponse, limitRequest } from '@/lib/server-http'
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const query = params.get('q')?.trim()
  const max = Number(params.get('max') ?? '10')
  if (!query || query.length < 2 || query.length > 200 || !Number.isInteger(max) || max < 1 || max > 20) {
    return NextResponse.json({ error: 'Usa q de 2 a 200 caracteres y max entero entre 1 y 20.' }, { status: 400 })
  }
  const limited = limitRequest(request)
  if (limited) return limited
  try {
    const result = await cache.remember(`search:${query.toLowerCase().replace(/\s+/g, ' ')}:${max}`, CACHE_TTL.search,
      () => searchVideos(query, max), data => data.length > 0)
    return NextResponse.json({ tracks: result.data, fromCache: result.fromCache })
  } catch (error) { return errorResponse(error) }
}
