import { Track, Wave } from '@/types/wave'
import { DEFAULT_SESSION, SessionOptions, waveHref } from './wave-sessions'
interface TracksResponse { tracks: Track[]; fromCache: boolean; partial?: boolean }
interface WaveResponse extends TracksResponse { wave: Wave }
export async function apiGet<T>(url: string, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(25000)
  try {
    const res = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? `La solicitud falló (${res.status}).`)
    return data as T
  } catch (error) {
    if (signal?.aborted) throw error
    if (timeout.aborted) throw new Error('La solicitud tardó demasiado. Inténtalo de nuevo.')
    if (error instanceof TypeError) throw new Error('No se pudo conectar. Comprueba tu conexión y reintenta.')
    throw error
  }
}
export const fetchWavePlaylist = (id: string, signal?: AbortSignal, options: SessionOptions = DEFAULT_SESSION) => {
  const params = new URLSearchParams(waveHref(id, options).split('?')[1])
  params.set('id', id)
  return apiGet<WaveResponse>(`/api/wave?${params}`, signal)
}
export const fetchSearch = (query: string, max = 10, signal?: AbortSignal) => apiGet<TracksResponse>(`/api/search?${new URLSearchParams({ q: query, max: String(max) })}`, signal)
export const fetchRelated = (id: string, signal?: AbortSignal) => apiGet<TracksResponse>(`/api/related?videoId=${encodeURIComponent(id)}`, signal)
