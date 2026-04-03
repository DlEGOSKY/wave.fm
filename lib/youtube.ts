// === lib/youtube.ts ===
// Funciones que llaman directamente a YouTube Data API v3.
// Este archivo SOLO se importa desde las API Routes (servidor).
// NUNCA se importa desde componentes cliente — la API key quedaría expuesta.
//
// Cada búsqueda cuesta unidades de cuota de YouTube:
//   search.list  → 100 unidades por request
//   videos.list  → 1 unidad por request
// Con 10,000 unidades diarias tenemos ~95 búsquedas por día.

import { Track } from '@/types/wave'
import {
  YouTubeSearchResponse,
  YouTubeVideoResponse,
} from '@/types/youtube'
import { parseDuration, shuffle } from './utils'

const YT_API_BASE = 'https://www.googleapis.com/youtube/v3'

// Obtiene la API key desde las variables de entorno del servidor.
// NUNCA usar NEXT_PUBLIC_ — eso la expone al cliente.
function getApiKey(): string {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) {
    throw new Error('YOUTUBE_API_KEY no está definida en las variables de entorno')
  }
  return key
}

// Busca videos en YouTube por una query string.
// Devuelve hasta maxResults videos normalizados como Track[].
// La búsqueda se filtra a videos (no playlists ni canales) y
// excluye lives para evitar streams que no tienen duración definida.
export async function searchVideos(
  query: string,
  maxResults: number = 10
): Promise<Track[]> {
  const apiKey = getApiKey()

  const searchParams = new URLSearchParams({
    part: 'snippet',
    q: query,
    type: 'video',
    videoCategoryId: '10',   // categoría Music en YouTube
    videoEmbeddable: 'true', // solo videos que se pueden embeber con IFrame
    maxResults: String(maxResults),
    key: apiKey,
  })

  const searchRes = await fetch(`${YT_API_BASE}/search?${searchParams}`, {
    // next.revalidate no aplica aquí — la caché se maneja en cache.ts
    cache: 'no-store',
  })

  if (!searchRes.ok) {
    throw new Error(`YouTube search falló: ${searchRes.status} ${searchRes.statusText}`)
  }

  const searchData: YouTubeSearchResponse = await searchRes.json()
  const videoIds = searchData.items
    .map((item) => item.id.videoId)
    .filter(Boolean)
    .join(',')

  if (!videoIds) return []

  // Segunda llamada: videos.list para obtener duración (contentDetails)
  // Cuesta solo 1 unidad — mucho más eficiente que N llamadas individuales
  const videoParams = new URLSearchParams({
    part: 'snippet,contentDetails',
    id: videoIds,
    key: apiKey,
  })

  const videoRes = await fetch(`${YT_API_BASE}/videos?${videoParams}`, {
    cache: 'no-store',
  })

  if (!videoRes.ok) {
    throw new Error(`YouTube videos.list falló: ${videoRes.status} ${videoRes.statusText}`)
  }

  const videoData: YouTubeVideoResponse = await videoRes.json()

  // Normaliza la respuesta de YouTube a nuestro tipo Track
  return videoData.items
    .map((item) => ({
      id: item.id,
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      thumbnail:
        item.snippet.thumbnails.maxres?.url ??
        item.snippet.thumbnails.high?.url ??
        item.snippet.thumbnails.medium?.url ??
        item.snippet.thumbnails.default.url,
      duration: parseDuration(item.contentDetails.duration),
    }))
    // Filtramos livestreams (dur=0) y videos muy largos (>2h)
    .filter((t) => t.duration > 0 && t.duration < 7200)
}

// Construye la playlist completa de una wave combinando múltiples queries.
// Cada query de la wave aporta hasta 7 videos → ~21 videos totales mezclados.
// La mezcla Fisher-Yates evita que siempre empiece con los mismos videos.
export async function buildWavePlaylist(queries: string[]): Promise<Track[]> {
  // Ejecutamos todas las búsquedas en paralelo para minimizar latencia
  const results = await Promise.allSettled(
    queries.map((q) => searchVideos(q, 7))
  )

  const tracks: Track[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      tracks.push(...result.value)
    }
    // Si una query falla, simplemente no aportamos esos tracks — la wave sigue funcionando
  }

  // Eliminamos duplicados por video ID (pueden aparecer en varias queries)
  const unique = Array.from(
    new Map(tracks.map((t) => [t.id, t])).values()
  )

  // Mezclamos aleatoriamente para variedad en cada sesión
  return shuffle(unique)
}

// Obtiene videos relacionados al video actual para extender la cola infinita.
// Se llama cuando la cola llega a la mitad — el usuario nunca nota el límite.
export async function getRelatedVideos(videoId: string): Promise<Track[]> {
  const apiKey = getApiKey()

  const searchParams = new URLSearchParams({
    part: 'snippet',
    relatedToVideoId: videoId,
    type: 'video',
    videoEmbeddable: 'true',
    maxResults: '10',
    key: apiKey,
  })

  const searchRes = await fetch(`${YT_API_BASE}/search?${searchParams}`, {
    cache: 'no-store',
  })

  if (!searchRes.ok) {
    // Los relacionados son opcionales — si fallan, la cola simplemente no crece
    console.error(`Related videos falló: ${searchRes.status}`)
    return []
  }

  const searchData: YouTubeSearchResponse = await searchRes.json()
  const videoIds = searchData.items
    .map((item) => item.id.videoId)
    .filter(Boolean)
    .join(',')

  if (!videoIds) return []

  const videoParams = new URLSearchParams({
    part: 'snippet,contentDetails',
    id: videoIds,
    key: apiKey,
  })

  const videoRes = await fetch(`${YT_API_BASE}/videos?${videoParams}`, {
    cache: 'no-store',
  })

  if (!videoRes.ok) return []

  const videoData: YouTubeVideoResponse = await videoRes.json()

  return videoData.items
    .map((item) => ({
      id: item.id,
      title: item.snippet.title,
      channel: item.snippet.channelTitle,
      thumbnail:
        item.snippet.thumbnails.maxres?.url ??
        item.snippet.thumbnails.high?.url ??
        item.snippet.thumbnails.medium?.url ??
        item.snippet.thumbnails.default.url,
      duration: parseDuration(item.contentDetails.duration),
    }))
    .filter((t) => t.duration > 0 && t.duration < 7200)
}