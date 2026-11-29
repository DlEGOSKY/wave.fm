'use client'
import { createContext, useContext, useReducer, useCallback, useRef, ReactNode } from 'react'
import { PlayerState, PlayerAction, Track, Wave } from '@/types/wave'
import { playerReducer, initialPlayerState } from './playerReducer'
export interface PlayerCommands {
  play: () => void
  pause: () => void
  seek: (seconds: number) => void
  retry: () => void
}
interface PlayerContextValue {
  state: PlayerState
  dispatch: React.Dispatch<PlayerAction>
  playWave: (wave: Wave, queue: Track[], checkpoint?: { trackId: string; seconds: number }) => void
  playTrack: (track: Track, wave?: Wave) => void
  playSelection: (tracks: Track[], trackId?: string, seconds?: number) => void
  togglePlay: () => void
  resume: () => void
  pause: () => void
  retry: () => void
  nextTrack: () => void
  prevTrack: () => void
  setVolume: (volume: number) => void
  setMuted: (muted: boolean) => void
  seekTo: (seconds: number) => void
  registerCommands: (commands: PlayerCommands | null) => void
  toggleShuffle: () => void
  toggleRepeat: () => void
}
const PlayerContext = createContext<PlayerContextValue | null>(null)
export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState)
  const commands = useRef<PlayerCommands | null>(null)
  const registerCommands = useCallback((value: PlayerCommands | null) => { commands.current = value }, [])
  const playWave = useCallback((wave: Wave, queue: Track[], checkpoint?: { trackId: string; seconds: number }) => {
    if (checkpoint) dispatch({ type: 'RESTORE_WAVE', payload: { wave, queue, ...checkpoint } })
    else dispatch({ type: 'PLAY_WAVE', payload: { wave, queue } })
  }, [])
  const playTrack = useCallback((track: Track, wave?: Wave) => {
    if (wave) dispatch({ type: 'PLAY_WAVE', payload: { wave, queue: [track] } })
    else dispatch({ type: 'SET_TRACK', payload: track })
  }, [])
  const playSelection = useCallback((queue: Track[], trackId?: string, seconds?: number) => dispatch({ type: 'PLAY_SELECTION', payload: { queue, trackId, seconds } }), [])
  const resume = useCallback(() => {
    dispatch({ type: 'REQUEST_PLAY', payload: true })
    commands.current?.play() // Keep the real user activation gesture.
  }, [])
  const pause = useCallback(() => {
    dispatch({ type: 'REQUEST_PLAY', payload: false })
    commands.current?.pause()
  }, [])
  const togglePlay = useCallback(() => {
    if (state.isPlaying) pause()
    else resume()
  }, [state.isPlaying, pause, resume])
  const retry = useCallback(() => {
    dispatch({ type: 'RETRY_TRACK' })
    commands.current?.retry()
  }, [])
  const nextTrack = useCallback(() => dispatch({ type: 'NEXT_TRACK' }), [])
  const prevTrack = useCallback(() => dispatch({ type: 'PREV_TRACK' }), [])
  const setVolume = useCallback((v: number) => dispatch({ type: 'SET_VOLUME', payload: v }), [])
  const setMuted = useCallback((m: boolean) => dispatch({ type: 'SET_MUTED', payload: m }), [])
  const toggleShuffle = useCallback(() => dispatch({ type: 'TOGGLE_SHUFFLE' }), [])
  const toggleRepeat = useCallback(() => dispatch({ type: 'TOGGLE_REPEAT' }), [])
  const seekTo = useCallback((seconds: number) => {
    if (Number.isFinite(seconds)) commands.current?.seek(Math.max(0, seconds))
  }, [])
  return <PlayerContext.Provider value={{ state, dispatch, playWave, playTrack, playSelection, togglePlay,
    resume, pause, retry, nextTrack, prevTrack, setVolume, setMuted, seekTo, registerCommands,
    toggleShuffle, toggleRepeat }}>{children}</PlayerContext.Provider>
}
export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer debe usarse dentro de PlayerProvider')
  return ctx
}
