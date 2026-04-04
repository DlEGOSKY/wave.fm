// === hooks/useKeyboardShortcuts.ts ===
// Shortcuts globales de teclado — vive en AppShell.
// Solo activos cuando el foco NO está en un input de texto.
//
// Espacio    → play/pause
// ArrowRight → siguiente track
// ArrowLeft  → track anterior
// M          → mute/unmute
// ArrowUp    → volumen +10
// ArrowDown  → volumen -10
// F          → favorito del track actual

'use client'

import { useEffect } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { useFavoritos } from './useFavoritos'

export function useKeyboardShortcuts() {
  const { state, togglePlay, nextTrack, prevTrack, setVolume, setMuted } = usePlayer()
  const { toggleFavorito } = useFavoritos()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // No interceptar si el foco está en un input, textarea o elemento editable
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || (e.target as HTMLElement)?.isContentEditable) return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePlay()
          break

        case 'ArrowRight':
          e.preventDefault()
          nextTrack()
          break

        case 'ArrowLeft':
          e.preventDefault()
          prevTrack()
          break

        case 'm':
        case 'M':
          setMuted(!state.isMuted)
          break

        case 'ArrowUp':
          e.preventDefault()
          setVolume(Math.min(100, state.volume + 10))
          break

        case 'ArrowDown':
          e.preventDefault()
          setVolume(Math.max(0, state.volume - 10))
          break

        case 'f':
        case 'F':
          if (state.currentTrack) toggleFavorito(state.currentTrack)
          break
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [state, togglePlay, nextTrack, prevTrack, setVolume, setMuted, toggleFavorito])
}