'use client'
import { useEffect, useState } from 'react'
import { apiGet } from '@/lib/api'
import { Track } from '@/types/wave'
interface GenreResult { tracks: Track[]; partial?: boolean }
type Result = { key: string; status: 'success' | 'error'; tracks: Track[]; partial: boolean; error: string }
export function useGenreSelection(genre: string) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const key = JSON.stringify([genre, attempt])
  useEffect(() => {
    const controller = new AbortController()
    apiGet<GenreResult>('/api/charts?genre=' + encodeURIComponent(genre), controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ key, status: 'success', tracks: data.tracks, partial: !!data.partial, error: '' })
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ key, status: 'error', tracks: [], partial: false, error: error instanceof Error ? error.message : 'No se pudo cargar la selección.' })
    })
    return () => controller.abort()
  }, [genre, key])
  return { ...(result?.key === key ? result : { key, status: 'loading' as const, tracks: [], partial: false, error: '' }), retry: () => setAttempt(value => value + 1) }
}
