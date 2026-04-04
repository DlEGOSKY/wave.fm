// === hooks/useHistorial.ts ===
// Registra automáticamente cada track reproducido en localStorage.
// Máximo 100 entradas — las más recientes primero.

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { Track } from '@/types/wave'

const KEY = 'wavefm:historial'
const MAX = 100

export interface HistorialEntry {
  track: Track
  waveId: string | null
  timestamp: number
}

function read(): HistorialEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function write(entries: HistorialEntry[]) {
  try { localStorage.setItem(KEY, JSON.stringify(entries)) } catch {}
}

export function useHistorial() {
  const [historial, setHistorial] = useState<HistorialEntry[]>([])
  const { state } = usePlayer()
  const lastTrackId = useRef<string | null>(null)

  useEffect(() => { setHistorial(read()) }, [])

  // Registra cuando cambia el track
  useEffect(() => {
    const track = state.currentTrack
    if (!track || track.id === lastTrackId.current) return
    lastTrackId.current = track.id

    const entry: HistorialEntry = {
      track,
      waveId: state.activeWave?.id ?? null,
      timestamp: Date.now(),
    }

    setHistorial(prev => {
      // Elimina si ya existe para que quede al tope
      const filtered = prev.filter(e => e.track.id !== track.id)
      const updated = [entry, ...filtered].slice(0, MAX)
      write(updated)
      return updated
    })
  }, [state.currentTrack?.id])

  const limpiarHistorial = useCallback(() => {
    write([])
    setHistorial([])
  }, [])

  return { historial, limpiarHistorial }
}