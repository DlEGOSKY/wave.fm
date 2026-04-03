// === hooks/useMoodTracking.ts ===
// Registra en localStorage las waves que el usuario escucha.
// Sin backend, sin cuenta — privado y local.
//
// Datos guardados por sesión de wave:
//   waveId, timestamp de entrada, duración total, tracks reproducidos
//
// MoodHistory usa estos datos para mostrar:
//   - Waves más escuchadas por hora del día
//   - Racha de días con música
//   - Wave favorita de la semana

'use client'

import { useEffect, useRef, useCallback } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { MoodEntry } from '@/types/wave'

const STORAGE_KEY = 'wavefm:mood-history'
const MAX_ENTRIES = 500  // límite para no crecer indefinidamente

export function useMoodTracking() {
  const { state } = usePlayer()
  const sessionStartRef = useRef<number | null>(null)
  const tracksPlayedRef = useRef(0)
  const currentWaveIdRef = useRef<string | null>(null)

  // Lee el historial completo desde localStorage
  const readHistory = useCallback((): MoodEntry[] => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as MoodEntry[]) : []
    } catch {
      return []
    }
  }, [])

  // Guarda una nueva entrada en el historial
  const saveEntry = useCallback((entry: MoodEntry) => {
    const history = readHistory()
    const updated = [entry, ...history].slice(0, MAX_ENTRIES)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // localStorage puede fallar en modo privado o con cuota llena
      console.warn('No se pudo guardar el mood entry')
    }
  }, [readHistory])

  // Cierra la sesión actual y guarda la entrada
  const closeCurrentSession = useCallback(() => {
    if (!sessionStartRef.current || !currentWaveIdRef.current) return

    const duration = Math.floor((Date.now() - sessionStartRef.current) / 1000)

    // Solo registramos sesiones de más de 30 segundos
    if (duration > 30) {
      saveEntry({
        waveId: currentWaveIdRef.current,
        timestamp: sessionStartRef.current,
        duration,
        tracksPlayed: tracksPlayedRef.current,
      })
    }

    sessionStartRef.current = null
    tracksPlayedRef.current = 0
    currentWaveIdRef.current = null
  }, [saveEntry])

  // Detecta cambio de wave activa
  useEffect(() => {
    const newWaveId = state.activeWave?.id ?? null

    if (newWaveId !== currentWaveIdRef.current) {
      // Cierra la sesión anterior si existía
      closeCurrentSession()

      // Abre una nueva sesión
      if (newWaveId) {
        sessionStartRef.current = Date.now()
        currentWaveIdRef.current = newWaveId
        tracksPlayedRef.current = 0
      }
    }
  }, [state.activeWave?.id, closeCurrentSession])

  // Cuenta los tracks reproducidos en esta sesión
  useEffect(() => {
    if (state.currentTrack && currentWaveIdRef.current) {
      tracksPlayedRef.current += 1
    }
  }, [state.currentTrack?.id])

  // Cierra la sesión al cerrar la pestaña/ventana
  useEffect(() => {
    const handleUnload = () => closeCurrentSession()
    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [closeCurrentSession])

  return { readHistory }
}
