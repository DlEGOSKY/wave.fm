// === context/PlayerContext.tsx ===
// ACTUALIZADO — agrega seekTo al contexto para que ProgressBar
// pueda hacer seek sin instanciar un segundo YT.Player.
// seekTo se registra desde useYouTubePlayer vía registerSeek().

'use client'

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useRef,
  ReactNode,
} from 'react'
import { PlayerState, PlayerAction, Track, Wave } from '@/types/wave'
import { playerReducer, initialPlayerState } from './playerReducer'

interface PlayerContextValue {
  state: PlayerState
  dispatch: React.Dispatch<PlayerAction>
  playWave: (wave: Wave, queue: Track[]) => void
  playTrack: (track: Track) => void
  togglePlay: () => void
  nextTrack: () => void
  prevTrack: () => void
  setVolume: (volume: number) => void
  setMuted: (muted: boolean) => void
  // seekTo se registra desde useYouTubePlayer — evita instanciar un segundo player
  seekTo: (seconds: number) => void
  registerSeek: (fn: (seconds: number) => void) => void
  toggleShuffle: () => void
  toggleRepeat: () => void
}

const PlayerContext = createContext<PlayerContextValue | null>(null)

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState)
  // Ref para la función seek — se asigna cuando el player de YouTube está listo
  const seekFnRef = useRef<(seconds: number) => void>(() => {})

  const playWave = useCallback((wave: Wave, queue: Track[]) => {
    // PLAY_WAVE es atómico — setea wave, queue, track e index en un solo dispatch
    // Evita el bug donde currentIndex queda en -1 por race condition entre dispatches
    dispatch({ type: 'PLAY_WAVE', payload: { wave, queue } })
  }, [])

  const playTrack = useCallback((track: Track) => {
    dispatch({ type: 'SET_TRACK', payload: track })
    dispatch({ type: 'SET_PLAYING', payload: true })
  }, [])

  const togglePlay = useCallback(() => {
    dispatch({ type: 'SET_PLAYING', payload: !state.isPlaying })
  }, [state.isPlaying])

  const nextTrack = useCallback(() => dispatch({ type: 'NEXT_TRACK' }), [])
  const prevTrack = useCallback(() => dispatch({ type: 'PREV_TRACK' }), [])
  const setVolume  = useCallback((v: number) => dispatch({ type: 'SET_VOLUME', payload: v }), [])
  const setMuted      = useCallback((m: boolean) => dispatch({ type: 'SET_MUTED', payload: m }), [])
  const toggleShuffle = useCallback(() => dispatch({ type: 'TOGGLE_SHUFFLE' }), [])
  const toggleRepeat  = useCallback(() => dispatch({ type: 'TOGGLE_REPEAT' }), [])

  // seekTo llama a la función registrada por useYouTubePlayer
  const seekTo = useCallback((seconds: number) => {
    seekFnRef.current(seconds)
    dispatch({ type: 'SET_CURRENT_TIME', payload: seconds })
  }, [])

  // useYouTubePlayer llama registerSeek() cuando el player está listo
  const registerSeek = useCallback((fn: (seconds: number) => void) => {
    seekFnRef.current = fn
  }, [])

  return (
    <PlayerContext.Provider value={{
      state, dispatch,
      playWave, playTrack, togglePlay,
      nextTrack, prevTrack, setVolume, setMuted,
      seekTo, registerSeek,
      toggleShuffle, toggleRepeat,
    }}>
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer debe usarse dentro de PlayerProvider')
  return ctx
}