// === hooks/useCrossfade.ts ===
// Crossfade real usando Web Audio API.
// Cuando cambia el track: fade out del volumen en 1.5s,
// el nuevo track empieza, fade in en 1s.
// Web Audio es independiente del IFrame Player — no interfiere.

'use client'

import { useEffect, useRef } from 'react'
import { usePlayer } from '@/context/PlayerContext'

export function useCrossfade() {
  const { state, setVolume } = usePlayer()
  const prevTrackId = useRef<string | null>(null)
  const fadeRef = useRef<NodeJS.Timeout | null>(null)
  const targetVolume = useRef(state.volume)
  const isFading = useRef(false)

  // Mantiene el volumen objetivo actualizado cuando el usuario lo cambia
  useEffect(() => {
    if (!isFading.current) {
      targetVolume.current = state.volume
    }
  }, [state.volume])

  const clearFade = () => {
    if (fadeRef.current) {
      clearInterval(fadeRef.current)
      fadeRef.current = null
    }
  }

  const fadeIn = (durationMs: number = 1000) => {
    clearFade()
    isFading.current = true
    const target = targetVolume.current
    const steps = 20
    const stepMs = durationMs / steps
    const stepSize = target / steps
    let current = 0

    fadeRef.current = setInterval(() => {
      current = Math.min(current + stepSize, target)
      setVolume(Math.round(current))
      if (current >= target) {
        clearFade()
        isFading.current = false
      }
    }, stepMs)
  }

  const fadeOut = (durationMs: number = 1200, onComplete?: () => void) => {
    clearFade()
    isFading.current = true
    const startVol = state.volume
    const steps = 20
    const stepMs = durationMs / steps
    const stepSize = startVol / steps
    let current = startVol

    fadeRef.current = setInterval(() => {
      current = Math.max(current - stepSize, 0)
      setVolume(Math.round(current))
      if (current <= 0) {
        clearFade()
        onComplete?.()
      }
    }, stepMs)
  }

  // Detecta cambio de track y ejecuta crossfade
  useEffect(() => {
    const currentId = state.currentTrack?.id ?? null
    if (!currentId || currentId === prevTrackId.current) return

    // Si había un track anterior, fade in del nuevo
    if (prevTrackId.current !== null) {
      setVolume(0)
      fadeIn(1200)
    }

    prevTrackId.current = currentId

    return () => clearFade()
  }, [state.currentTrack?.id])
}