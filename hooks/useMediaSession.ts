// === hooks/useMediaSession.ts ===
// Sincroniza el player con la Media Session API del navegador.
// Esto permite controlar la música desde:
//   - Pantalla bloqueada del móvil
//   - Notificaciones del sistema
//   - Auriculares con controles
//   - Barra de medios de Chrome/Edge

'use client'

import { useEffect } from 'react'
import { usePlayer } from '@/context/PlayerContext'

export function useMediaSession() {
  const { state, togglePlay, nextTrack, prevTrack } = usePlayer()
  const { currentTrack, isPlaying, activeWave } = state

  // Actualiza los metadatos cuando cambia el track
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack) return

    navigator.mediaSession.metadata = new MediaMetadata({
      title:  currentTrack.title,
      artist: currentTrack.channel,
      album:  activeWave?.name ?? 'Wave.fm',
      artwork: currentTrack.thumbnail ? [
        { src: currentTrack.thumbnail, sizes: '96x96',  type: 'image/jpeg' },
        { src: currentTrack.thumbnail, sizes: '128x128', type: 'image/jpeg' },
        { src: currentTrack.thumbnail, sizes: '192x192', type: 'image/jpeg' },
        { src: currentTrack.thumbnail, sizes: '256x256', type: 'image/jpeg' },
      ] : [],
    })
  }, [currentTrack?.id, activeWave?.name])

  // Actualiza el estado de reproducción
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
  }, [isPlaying])

  // Registra los action handlers — botones del SO
  useEffect(() => {
    if (!('mediaSession' in navigator)) return

    const handlers: Array<[MediaSessionAction, () => void]> = [
      ['play',          togglePlay],
      ['pause',         togglePlay],
      ['nexttrack',     nextTrack],
      ['previoustrack', prevTrack],
      ['stop',          togglePlay],
    ]

    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler)
      } catch {
        // Algunos navegadores no soportan todos los actions
      }
    }

    return () => {
      for (const [action] of handlers) {
        try {
          navigator.mediaSession.setActionHandler(action, null)
        } catch {}
      }
    }
  }, [togglePlay, nextTrack, prevTrack])
}