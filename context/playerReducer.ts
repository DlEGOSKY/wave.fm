// === context/playerReducer.ts ===
// ACTUALIZADO — Shuffle, Repeat y PLAY_WAVE atómico

import { PlayerState, PlayerAction, RepeatMode } from '@/types/wave'
import { shuffle } from '@/lib/utils'

export const initialPlayerState: PlayerState = {
  currentTrack: null,
  currentIndex: -1,
  queue: [],
  originalQueue: [],
  isPlaying: false,
  volume: 80,
  currentTime: 0,
  duration: 0,
  activeWave: null,
  isLoading: false,
  isMuted: false,
  isShuffle: false,
  repeatMode: 'none',
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {

    case 'PLAY_WAVE': {
      const { wave, queue } = action.payload
      if (queue.length === 0) return state
      // Si shuffle está activo, mezclamos la nueva cola
      const finalQueue = state.isShuffle ? shuffle(queue) : queue
      return {
        ...state,
        activeWave: wave,
        queue: finalQueue,
        originalQueue: queue,
        currentTrack: finalQueue[0],
        currentIndex: 0,
        currentTime: 0,
        duration: 0,
        isPlaying: true,
        isLoading: true,
      }
    }

    case 'SET_TRACK': {
      const idx = state.queue.findIndex(t => t.id === action.payload.id)
      return {
        ...state,
        currentTrack: action.payload,
        currentIndex: idx >= 0 ? idx : state.currentIndex,
        currentTime: 0,
        duration: 0,
      }
    }

    case 'SET_QUEUE':
      return { ...state, queue: action.payload, originalQueue: action.payload, currentIndex: -1 }

    case 'APPEND_QUEUE':
      return {
        ...state,
        queue: [...state.queue, ...action.payload],
        originalQueue: [...state.originalQueue, ...action.payload],
      }

    case 'NEXT_TRACK': {
      if (state.queue.length === 0) return state

      // Repeat one — vuelve al mismo track
      if (state.repeatMode === 'one') {
        return { ...state, currentTime: 0, duration: 0, isLoading: true, isPlaying: true }
      }

      const nextIdx = state.currentIndex + 1

      // Fin de cola
      if (nextIdx >= state.queue.length) {
        // Repeat all — vuelve al inicio
        if (state.repeatMode === 'all') {
          return {
            ...state,
            currentTrack: state.queue[0],
            currentIndex: 0,
            currentTime: 0,
            duration: 0,
            isLoading: true,
            isPlaying: true,
          }
        }
        // Sin repeat — para
        return { ...state, isPlaying: false, isLoading: false }
      }

      return {
        ...state,
        currentTrack: state.queue[nextIdx],
        currentIndex: nextIdx,
        currentTime: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
      }
    }

    case 'PREV_TRACK': {
      if (state.queue.length === 0) return state

      if (state.currentTime > 3 || state.currentIndex <= 0) {
        return { ...state, currentTime: 0 }
      }

      const prevIdx = state.currentIndex - 1
      return {
        ...state,
        currentTrack: state.queue[prevIdx],
        currentIndex: prevIdx,
        currentTime: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
      }
    }

    case 'TOGGLE_SHUFFLE': {
      const newShuffle = !state.isShuffle
      if (newShuffle) {
        // Activar shuffle — mezcla la cola manteniendo el track actual primero
        const rest = state.queue.filter(t => t.id !== state.currentTrack?.id)
        const shuffled = state.currentTrack
          ? [state.currentTrack, ...shuffle(rest)]
          : shuffle(state.queue)
        return {
          ...state,
          isShuffle: true,
          queue: shuffled,
          currentIndex: 0,
        }
      } else {
        // Desactivar shuffle — restaura la cola original
        const originalIdx = state.originalQueue.findIndex(
          t => t.id === state.currentTrack?.id
        )
        return {
          ...state,
          isShuffle: false,
          queue: state.originalQueue,
          currentIndex: originalIdx >= 0 ? originalIdx : 0,
        }
      }
    }

    case 'TOGGLE_REPEAT': {
      const cycle: RepeatMode[] = ['none', 'all', 'one']
      const current = cycle.indexOf(state.repeatMode)
      const next = cycle[(current + 1) % cycle.length]
      return { ...state, repeatMode: next }
    }

    case 'SET_PLAYING':     return { ...state, isPlaying: action.payload }
    case 'SET_VOLUME':      return { ...state, volume: action.payload }
    case 'SET_CURRENT_TIME':return { ...state, currentTime: action.payload }
    case 'SET_DURATION':    return { ...state, duration: action.payload }
    case 'SET_WAVE':        return { ...state, activeWave: action.payload }
    case 'SET_LOADING':     return { ...state, isLoading: action.payload }
    case 'SET_MUTED':       return { ...state, isMuted: action.payload }

    default: return state
  }
}