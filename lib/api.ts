// === lib/api.ts ===
// Funciones que los componentes cliente usan para llamar a NUESTRAS API Routes.
// Estas SÍ se importan desde el cliente — solo hablan con /api/*, nunca con YouTube.
// La separación es: lib/youtube.ts (servidor) ←→ lib/api.ts (cliente)

import { Track, Wave } from '@/types/wave'

// Respuesta de /api/wave
interface WaveResponse {
  tracks: Track[]
  wave: Wave
  fromCache: boolean
}

// Respuesta de /api/search y /api/related
interface TracksResponse {
  tracks: Track[]
  fromCache: boolean
}

// Carga la playlist completa de una wave.
// Se llama desde useWaveQueue al entrar a una wave.
export async function fetchWavePlaylist(waveId: string): Promise<WaveResponse> {
  const res = await fetch(`/api/wave?id=${encodeURIComponent(waveId)}`)

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? `Error ${res.status} cargando wave`)
  }

  return res.json()
}

// Búsqueda libre — usada por la barra de búsqueda
export async function fetchSearch(
  query: string,
  maxResults: number = 10
): Promise<TracksResponse> {
  const params = new URLSearchParams({ q: query, max: String(maxResults) })
  const res = await fetch(`/api/search?${params}`)

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? `Error ${res.status} en búsqueda`)
  }

  return res.json()
}

// Obtiene videos relacionados para extender la cola
export async function fetchRelated(videoId: string): Promise<TracksResponse> {
  const res = await fetch(`/api/related?videoId=${encodeURIComponent(videoId)}`)

  if (!res.ok) {
    // Los relacionados son opcionales — si fallan, devolvemos vacío sin lanzar
    return { tracks: [], fromCache: false }
  }

  return res.json()
}
