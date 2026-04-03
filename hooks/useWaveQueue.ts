// === hooks/useWaveQueue.ts ===
// Maneja la cola de canciones de una wave.
// Responsabilidades:
//   1. Cargar la playlist inicial al entrar a una wave (/api/wave)
//   2. Detectar cuando la cola llega a la mitad y extenderla (/api/related)
//   3. La cola es efectivamente infinita — el usuario nunca ve el final
//
// Este hook NO controla el player directamente — solo gestiona
// la lista de tracks en el PlayerContext. useYouTubePlayer reacciona
// a los cambios de currentTrack y carga el video en YouTube.

'use client'

import { useEffect, useRef, useCallback } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { fetchWavePlaylist, fetchRelated } from '@/lib/api'

export function useWaveQueue() {
  const { state, dispatch, playWave } = usePlayer()
  const isLoadingPlaylist = useRef(false)
  const isLoadingRelated = useRef(false)
  const lastExtendedVideoId = useRef<string | null>(null)

  // Carga la playlist completa de una wave y arranca la reproducción.
  // Se llama desde WaveCard al hacer click en una wave.
  const enterWave = useCallback(
    async (waveId: string) => {
      if (isLoadingPlaylist.current) return
      isLoadingPlaylist.current = true
      dispatch({ type: 'SET_LOADING', payload: true })

      try {
        const { tracks, wave } = await fetchWavePlaylist(waveId)

        if (tracks.length === 0) {
          console.error('La wave no tiene tracks')
          dispatch({ type: 'SET_LOADING', payload: false })
          return
        }

        // playWave establece la wave, la cola y el primer track en el contexto
        // useYouTubePlayer detecta el cambio de currentTrack y carga el video
        playWave(wave, tracks)
      } catch (error) {
        console.error('Error entrando a wave:', error)
        dispatch({ type: 'SET_LOADING', payload: false })
      } finally {
        isLoadingPlaylist.current = false
      }
    },
    [dispatch, playWave]
  )

  // Extiende la cola cuando llegamos a la mitad.
  // Se ejecuta silenciosamente en background — el usuario no lo nota.
  const extendQueue = useCallback(
    async (videoId: string) => {
      // Evitamos llamadas duplicadas para el mismo video
      if (isLoadingRelated.current || lastExtendedVideoId.current === videoId) return
      isLoadingRelated.current = true
      lastExtendedVideoId.current = videoId

      try {
        const { tracks } = await fetchRelated(videoId)
        if (tracks.length > 0) {
          dispatch({ type: 'APPEND_QUEUE', payload: tracks })
        }
      } catch (error) {
        // Los relacionados son opcionales — si fallan, la cola simplemente no crece
        console.warn('No se pudieron cargar videos relacionados:', error)
      } finally {
        isLoadingRelated.current = false
      }
    },
    [dispatch]
  )

  // Monitorea la posición en la cola y extiende cuando llegamos a la mitad.
  // Este efecto se ejecuta cada vez que cambia el track actual.
  useEffect(() => {
    if (!state.currentTrack || state.queue.length === 0) return

    const currentIndex = state.queue.findIndex(
      (t) => t.id === state.currentTrack!.id
    )

    if (currentIndex === -1) return

    // Cuando llegamos al 50% de la cola, cargamos más tracks
    const halfwayPoint = Math.floor(state.queue.length / 2)
    const isNearHalfway = currentIndex >= halfwayPoint

    if (isNearHalfway && state.currentTrack) {
      extendQueue(state.currentTrack.id)
    }
  }, [state.currentTrack?.id, state.queue.length, extendQueue])

  return { enterWave }
}
