import { NextRequest, NextResponse } from 'next/server'
import { parseYouTubeLink } from '@/lib/youtube-link'
import { resolveYouTubeVideo } from '@/lib/youtube-oembed'
import { cache } from '@/lib/cache'
import { errorResponse, limitRequest } from '@/lib/server-http'
export async function GET(request: NextRequest) {
  const id = parseYouTubeLink(request.nextUrl.searchParams.get('url') ?? '')
  if (!id) return NextResponse.json({ error: 'Pega un enlace HTTPS de un video de YouTube, no de una playlist o un canal.', code: 'INVALID_VIDEO_LINK' }, { status: 400 })
  const limited = limitRequest(request)
  if (limited) return limited
  try {
    const result = await cache.remember(`video-link:${id}`, 3600, () => resolveYouTubeVideo(id))
    return NextResponse.json({ track: result.data, fromCache: result.fromCache })
  } catch (error) { return errorResponse(error) }
}
