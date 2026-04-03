// === context/playerReducer.ts ===
// ACTUALIZADO — lógica de NEXT/PREV robusta con índice explícito

import { PlayerState, PlayerAction } from '@/types/wave'

export const initialPlayerState: PlayerState = {
  currentTrack: null,
  queue: [],
  isPlaying: false,
  volume: 80,
  currentTime: 0,
  duration: 0,
  activeWave: null,
  isLoading: false,
  isMuted: false,
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'SET_TRACK':
      return { ...state, currentTrack: action.payload, currentTime: 0, duration: 0 }

    case 'SET_QUEUE':
      return { ...state, queue: action.payload }

    case 'APPEND_QUEUE':
      return { ...state, queue: [...state.queue, ...action.payload] }

    case 'SET_PLAYING':
      return { ...state, isPlaying: action.payload }

    case 'SET_VOLUME':
      return { ...state, volume: action.payload }

    case 'SET_CURRENT_TIME':
      return { ...state, currentTime: action.payload }

    case 'SET_DURATION':
      return { ...state, duration: action.payload }

    case 'SET_WAVE':
      return { ...state, activeWave: action.payload }

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }

    case 'SET_MUTED':
      return { ...state, isMuted: action.payload }

    case 'NEXT_TRACK': {
      if (state.queue.length === 0) return state

      // Buscar índice actual — si no se encuentra, empezar desde 0
      const idx = state.currentTrack
        ? state.queue.findIndex(t => t.id === state.currentTrack!.id)
        : -1

      const nextIdx = idx + 1
      if (nextIdx >= state.queue.length) {
        // Cola terminada — quedarse en el último track sin romper
        return { ...state, isPlaying: false, isLoading: false }
      }

      return {
        ...state,
        currentTrack: state.queue[nextIdx],
        currentTime: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
      }
    }

    case 'PREV_TRACK': {
      if (state.queue.length === 0) return state

      const idx = state.currentTrack
        ? state.queue.findIndex(t => t.id === state.currentTrack!.id)
        : -1

      // Si llevamos más de 3 segundos, volver al inicio del track actual
      if (state.currentTime > 3 || idx <= 0) {
        return { ...state, currentTime: 0 }
      }

      const prevIdx = idx - 1
      return {
        ...state,
        currentTrack: state.queue[prevIdx],
        currentTime: 0,
        duration: 0,
        isLoading: true,
        isPlaying: true,
      }
    }

    default:
      return state
  }
}