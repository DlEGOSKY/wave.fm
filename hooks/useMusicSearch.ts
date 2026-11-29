'use client'
import { useEffect, useState } from 'react'
import { fetchSearch } from '@/lib/api'
import { Track } from '@/types/wave'

type SearchState = { key: string; status: 'idle' | 'loading' | 'success' | 'error'; tracks: Track[]; error: string }
export function useMusicSearch(query: string, max = 12) {
  const normalized = query.trim().slice(0, 200)
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify([normalized, max, attempt])
  const [result, setResult] = useState<SearchState>({ key: '', status: 'idle', tracks: [], error: '' })
  useEffect(() => {
    if (normalized.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const { tracks } = await fetchSearch(normalized, max, controller.signal)
        if (!controller.signal.aborted) setResult({ key, status: 'success', tracks, error: '' })
      } catch (error) {
        if (!controller.signal.aborted) setResult({ key, status: 'error', tracks: [], error: error instanceof Error ? error.message : 'No se pudo buscar. Inténtalo de nuevo.' })
      }
    }, 400)
    return () => { clearTimeout(timer); controller.abort() }
  }, [normalized, max, key])
  // Hide stale results immediately, including the debounce interval.
  const current: SearchState = normalized.length < 2
    ? { key, status: 'idle', tracks: [], error: '' }
    : result.key === key ? result : { key, status: 'loading', tracks: [], error: '' }
  return { ...current, retry: () => setAttempt(value => value + 1) }
}
