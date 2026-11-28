import { ApiError } from './errors'
import { Track } from '@/types/wave'
import { youtubeWatchUrl } from './youtube-link'
export async function resolveYouTubeVideo(id: string): Promise<Track> {
  const params = new URLSearchParams({ url: youtubeWatchUrl(id), format: 'json' })
  try {
    const response = await fetch(`https://www.youtube.com/oembed?${params}`, {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
    })
    if ([401, 403, 404].includes(response.status)) throw new ApiError('VIDEO_UNAVAILABLE', 'YouTube no permite abrir este enlace aquí. Comprueba que el video sea público y admita inserción.', 404)
    if (!response.ok) throw new ApiError('VIDEO_LOOKUP_FAILED', 'YouTube no pudo comprobar el enlace. Inténtalo de nuevo.', 502)
    const data = await response.json()
    if (data.type !== 'video' || typeof data.title !== 'string' || !data.title.trim() || typeof data.author_name !== 'string' || !data.author_name.trim()) {
      throw new ApiError('VIDEO_LOOKUP_FAILED', 'YouTube devolvió una respuesta incompleta. Inténtalo de nuevo.', 502)
    }
    // Never render the provider's HTML. The existing IFrame API owns playback.
    return { id, title: data.title.trim().slice(0, 300), channel: data.author_name.trim().slice(0, 150),
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, duration: 0 }
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)) throw new ApiError('VIDEO_LOOKUP_TIMEOUT', 'YouTube tardó demasiado en comprobar el enlace. Inténtalo de nuevo.', 504)
    throw new ApiError('VIDEO_LOOKUP_FAILED', 'No se pudo conectar con YouTube para comprobar el enlace.', 502)
  }
}
