import { NextRequest, NextResponse } from 'next/server'
import { getRelatedVideos } from '@/lib/youtube'
import { cache, CACHE_TTL } from '@/lib/cache'
import { errorResponse, limitRequest } from '@/lib/server-http'
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('videoId')
  if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return NextResponse.json({ error: 'videoId inválido.' }, { status: 400 })
  const limited = limitRequest(request)
  if (limited) return limited
  try {
    const result = await cache.remember(`related:${id}`, CACHE_TTL.related, () => getRelatedVideos(id), data => data.length > 0)
    return NextResponse.json({ tracks: result.data, fromCache: result.fromCache, strategy: 'metadata-search' })
  } catch (error) { return errorResponse(error) }
}
