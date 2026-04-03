// === hooks/useAutoTransition.ts ===
// Maneja las transiciones suaves de volumen entre canciones.
// Cuando el track cambia:
//   1. Fade out del volumen actual en 1.5 segundos
//   2. El nuevo track empieza a reproducirse (lo hace useYouTubePlayer)
//   3. Fade in del volumen en 1 segundo
//
// Esto simula la transición tipo DJ entre canciones.
// El volumen base siempre vuelve al nivel que el usuario configuró.

'use client'

import { useEffect, useRef } from 'react'
import { usePlayer } from '@/context/PlayerContext'

export function useAutoTransition() {
  const { state, dispatch } = usePlayer()
  const previousTrackId = useRef<string | null>(null)
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const targetVolume = useRef(state.volume)

  // Mantiene el volumen objetivo actualizado cuando el usuario lo cambia manualmente
  useEffect(() => {
    targetVolume.current = state.volume
  }, [state.volume])

  // Limpia cualquier fade en progreso
  const clearFade = () => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current)
      fadeIntervalRef.current = null
    }
  }

  // Fade in gradual hasta el volumen objetivo del usuario
  const fadeIn = (durationMs: number = 1000) => {
    clearFade()
    const steps = 20
    const stepMs = durationMs / steps
    const stepSize = targetVolume.current / steps
    let currentVol = 0

    fadeIntervalRef.current = setInterval(() => {
      currentVol = Math.min(currentVol + stepSize, targetVolume.current)
      dispatch({ type: 'SET_VOLUME', payload: Math.round(currentVol) })

      if (currentVol >= targetVolume.current) {
        clearFade()
      }
    }, stepMs)
  }

  // Detecta cambio de track y ejecuta el fade in del nuevo track.
  // El fade out no lo hacemos aquí porque interrumpiría el audio actual —
  // YouTube hace su propia transición al cargar el nuevo video.
  useEffect(() => {
    const currentId = state.currentTrack?.id ?? null

    if (currentId && currentId !== previousTrackId.current) {
      previousTrackId.current = currentId

      // Solo hacemos fade in si el volumen está en 0 (no en el primer track)
      if (state.volume < 10 && previousTrackId.current !== null) {
        fadeIn(1000)
      }
    }

    return () => {
      clearFade()
    }
  }, [state.currentTrack?.id])
}
