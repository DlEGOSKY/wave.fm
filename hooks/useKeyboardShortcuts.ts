// === hooks/useKeyboardShortcuts.ts ===
// ACTUALIZADO — con toast feedback visual

'use client'

import { useEffect } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { useFavoritos } from './useFavoritos'
import { useToast } from '@/components/ui/ToastSystem'

export function useKeyboardShortcuts() {
  const { state, togglePlay, nextTrack, prevTrack, setVolume, setMuted } = usePlayer()
  const { toggleFavorito, esFavorito } = useFavoritos()
  const { showToast } = useToast()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable) return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePlay()
          showToast(state.isPlaying ? 'Pausado' : 'Reproduciendo', 'wave')
          break
        case 'ArrowRight':
          e.preventDefault()
          nextTrack()
          showToast('Siguiente canción', 'next')
          break
        case 'ArrowLeft':
          e.preventDefault()
          prevTrack()
          showToast('Canción anterior', 'prev')
          break
        case 'm': case 'M':
          setMuted(!state.isMuted)
          showToast(state.isMuted ? 'Sonido activado' : 'Silenciado', 'volume')
          break
        case 'ArrowUp':
          e.preventDefault()
          const newVolUp = Math.min(100, state.volume + 10)
          setVolume(newVolUp)
          showToast(`Volumen ${newVolUp}%`, 'volume')
          break
        case 'ArrowDown':
          e.preventDefault()
          const newVolDown = Math.max(0, state.volume - 10)
          setVolume(newVolDown)
          showToast(`Volumen ${newVolDown}%`, 'volume')
          break
        case 'f': case 'F':
          if (state.currentTrack) {
            toggleFavorito(state.currentTrack)
            const yaEra = esFavorito(state.currentTrack.id)
            showToast(yaEra ? 'Quitado de favoritos' : 'Agregado a favoritos', 'heart')
          }
          break
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [state, togglePlay, nextTrack, prevTrack, setVolume, setMuted, toggleFavorito, esFavorito, showToast])
}