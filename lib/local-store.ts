'use client'
import { useCallback, useEffect, useState } from 'react'
import { Track, MoodEntry } from '@/types/wave'
const EVENT = 'wavefm:storage-change'
const memory = new Map<string, unknown[]>()
const volatileKeys = new Set<string>()
export function isTrack(value: unknown): value is Track {
  if (!value || typeof value !== 'object') return false
  const t = value as Track
  return typeof t.id === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(t.id) &&
    typeof t.title === 'string' && typeof t.channel === 'string' && typeof t.thumbnail === 'string' &&
    (!t.thumbnail || /^https:\/\/(i\.ytimg\.com|img\.youtube\.com)\//.test(t.thumbnail)) &&
    Number.isFinite(t.duration) && t.duration >= 0
}
export function isMoodEntry(value: unknown): value is MoodEntry {
  if (!value || typeof value !== 'object') return false
  const e = value as MoodEntry
  return typeof e.waveId === 'string' && Number.isFinite(e.timestamp) &&
    Number.isFinite(e.duration) && e.duration >= 0 && Number.isInteger(e.tracksPlayed) && e.tracksPlayed >= 0
}
export function readList<T>(key: string, valid: (value: unknown) => value is T): T[] {
  if (typeof window === 'undefined') return []
  if (volatileKeys.has(key)) return (memory.get(key) ?? []).filter(valid)
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter(valid).slice(0, 500) : []
  } catch { return (memory.get(key) ?? []).filter(valid) }
}
export function writeList<T>(key: string, list: T[]) {
  memory.set(key, list)
  let persisted = false
  try { localStorage.setItem(key, JSON.stringify(list)); volatileKeys.delete(key); persisted = true } catch { volatileKeys.add(key) }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }))
  return persisted
}
export function useLocalList<T>(key: string, valid: (value: unknown) => value is T) {
  const [items, setItems] = useState<T[]>([])
  useEffect(() => {
    const update = () => setItems(readList(key, valid))
    update()
    const onLocal = (event: Event) => { if ((event as CustomEvent).detail === key) update() }
    const onStorage = (event: StorageEvent) => { if (event.key === key || event.key === null) update() }
    window.addEventListener(EVENT, onLocal)
    window.addEventListener('storage', onStorage)
    return () => { window.removeEventListener(EVENT, onLocal); window.removeEventListener('storage', onStorage) }
  }, [key, valid])
  const update = useCallback((fn: (current: T[]) => T[]) => writeList(key, fn(readList(key, valid))), [key, valid])
  return [items, update] as const
}
