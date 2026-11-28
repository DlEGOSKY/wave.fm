'use client'
import { useCallback } from 'react'
import { Track } from '@/types/wave'
import { isTrack, useLocalList } from '@/lib/local-store'
export interface HistorialEntry { track: Track; waveId: string | null; timestamp: number }
export function isHistorialEntry(value: unknown): value is HistorialEntry {
  if (!value || typeof value !== 'object') return false
  const e = value as HistorialEntry
  return isTrack(e.track) && (e.waveId === null || typeof e.waveId === 'string') && Number.isFinite(e.timestamp)
}
export function useHistorial() {
  const [historial, update] = useLocalList('wavefm:historial', isHistorialEntry)
  const limpiarHistorial = useCallback(() => update(() => []), [update])
  return { historial, limpiarHistorial }
}
