import { cache, CACHE_TTL } from './cache'
import { ApiError } from './errors'
import { resolveYouTubeVideo } from './youtube-oembed'
import { editorialSelection, EditorialWave, SessionOptions } from './wave-sessions'

export async function loadEditorialPlaylist(profile: EditorialWave, options: SessionOptions) {
  const videos = editorialSelection(profile, options)
  const results = await Promise.allSettled(videos.map(async video => {
    const result = await cache.remember(`editorial-video:${video.id}`, CACHE_TTL.wave, () => resolveYouTubeVideo(video.id))
    return result.data
  }))
  const tracks = results.flatMap(result => result.status === 'fulfilled' ? [result.value] : [])
  if (!tracks.length) {
    const failure = results.find(result => result.status === 'rejected')
    if (failure?.status === 'rejected') throw failure.reason
    throw new ApiError('NO_RESULTS', 'No hay videos disponibles para esta selección. Prueba otro recorrido.', 404)
  }
  return { tracks, partial: tracks.length < videos.length, source: 'editorial' as const }
}
