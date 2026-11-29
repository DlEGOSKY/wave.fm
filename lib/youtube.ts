// Server only: this module is imported exclusively by API routes.
import { Track } from '@/types/wave'
import { YouTubeSearchResponse, YouTubeVideoResponse } from '@/types/youtube'
import { parseDuration, shuffle } from './utils'
import { ApiError } from './errors'
const BASE = 'https://www.googleapis.com/youtube/v3'

export async function youtubeRequest<T>(resource: string, params: Record<string, string>): Promise<T> {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) throw new ApiError('NOT_CONFIGURED', 'El catálogo de búsqueda no está disponible ahora. Puedes escuchar las selecciones editoriales o usar un enlace de YouTube.', 503)
  const query = new URLSearchParams({ ...params, key })
  try {
    const response = await fetch(`${BASE}/${resource}?${query}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      const reason = data.error?.errors?.[0]?.reason
      if (['quotaExceeded', 'dailyLimitExceeded', 'rateLimitExceeded'].includes(reason)) {
        throw new ApiError('QUOTA_EXCEEDED', 'La cuota de YouTube está agotada. Vuelve a intentarlo más tarde.', 429)
      }
      if ([400, 401, 403].includes(response.status)) {
        throw new ApiError('PROVIDER_CONFIGURATION', 'No pudimos acceder al catálogo de YouTube. Puedes escuchar las selecciones editoriales o intentarlo más tarde.', 503)
      }
      throw new ApiError('PROVIDER_ERROR', 'YouTube no está disponible. Inténtalo de nuevo.', 502)
    }
    return await response.json() as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)) {
      throw new ApiError('PROVIDER_TIMEOUT', 'YouTube tardó demasiado en responder. Inténtalo de nuevo.', 504)
    }
    // Never expose the fetch error, its cause or the URL containing the secret.
    throw new ApiError('PROVIDER_NETWORK', 'No se pudo conectar con YouTube. Inténtalo de nuevo.', 502)
  }
}
function normalize(data: YouTubeVideoResponse): Track[] {
  return data.items.map(item => ({
    id: item.id, title: item.snippet.title, channel: item.snippet.channelTitle,
    thumbnail: item.snippet.thumbnails.maxres?.url ?? item.snippet.thumbnails.high?.url ??
      item.snippet.thumbnails.medium?.url ?? item.snippet.thumbnails.default.url,
    duration: parseDuration(item.contentDetails.duration),
  })).filter(t => t.duration > 0 && t.duration < 7200)
}
export async function searchVideos(query: string, maxResults = 10): Promise<Track[]> {
  const data = await youtubeRequest<YouTubeSearchResponse>('search', {
    part: 'snippet', q: query, type: 'video', videoCategoryId: '10',
    videoEmbeddable: 'true', maxResults: String(maxResults), safeSearch: 'strict',
  })
  const ids = data.items.map(item => item.id.videoId).filter(Boolean).join(',')
  if (!ids) return []
  return normalize(await youtubeRequest<YouTubeVideoResponse>('videos', { part: 'snippet,contentDetails', id: ids }))
}
export async function buildWavePlaylist(queries: string[]) {
  const results = await Promise.allSettled(queries.map(q => searchVideos(q, 7)))
  const successes = results.filter(r => r.status === 'fulfilled')
  if (!successes.length) {
    const failure = results.find(r => r.status === 'rejected')
    throw failure?.status === 'rejected' ? failure.reason : new ApiError('NO_RESULTS', 'No se encontraron canciones.', 404)
  }
  const tracks = successes.flatMap(r => r.status === 'fulfilled' ? r.value : [])
  return { tracks: shuffle(Array.from(new Map(tracks.map(t => [t.id, t])).values())), partial: successes.length < results.length }
}
export async function getRelatedVideos(videoId: string): Promise<Track[]> {
  const data = await youtubeRequest<YouTubeVideoResponse>('videos', { part: 'snippet,contentDetails', id: videoId })
  const video = data.items[0]
  if (!video) throw new ApiError('VIDEO_NOT_FOUND', 'El video ya no está disponible para buscar más música.', 404)
  const tracks = await searchVideos(`${video.snippet.title} ${video.snippet.channelTitle}`.slice(0, 200), 10)
  return tracks.filter(t => t.id !== videoId)
}
