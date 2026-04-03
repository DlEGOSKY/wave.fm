// === hooks/usePlayerState.ts ===
// Estado derivado del PlayerContext — evita que los componentes
// calculen estas cosas por su cuenta y repitan lógica.

'use client'

import { useMemo } from 'react'
import { usePlayer } from '@/context/PlayerContext'

export function usePlayerState() {
  const { state } = usePlayer()

  return useMemo(() => {
    const { currentTrack, queue, activeWave, currentTime, duration, isPlaying } = state

    // Índice del track actual en la cola
    const currentIndex = currentTrack
      ? queue.findIndex((t) => t.id === currentTrack.id)
      : -1

    // Si hay track anterior disponible
    const hasPrev = currentIndex > 0

    // Si hay track siguiente disponible
    const hasNext = currentIndex >= 0 && currentIndex < queue.length - 1

    // Porcentaje de progreso — para la ProgressBar
    const progress = duration > 0 ? (currentTime / duration) * 100 : 0

    // Cuántos tracks quedan en la cola
    const tracksRemaining = currentIndex >= 0 ? queue.length - currentIndex - 1 : 0

    return {
      ...state,
      currentIndex,
      hasPrev,
      hasNext,
      progress,
      tracksRemaining,
    }
  }, [state])
}
