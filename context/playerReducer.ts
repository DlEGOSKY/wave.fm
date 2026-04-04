// === context/playerReducer.ts ===
// ACTUALIZADO — usa currentIndex explícito para navegación robusta

import { PlayerState, PlayerAction } from '@/types/wave'

export const initialPlayerState: PlayerState = {
  currentTrack: null,
  currentIndex: -1,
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

    case 'SET_TRACK': {
      // Busca el índice del track en la cola al asignarlo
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
      return { ...state, queue: action.payload, currentIndex: -1 }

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

      // Usa currentIndex directamente — no busca por ID
      const nextIdx = state.currentIndex + 1
      if (nextIdx >= state.queue.length) {
        // Cola terminada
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

      // Si lleva más de 3s, vuelve al inicio del track actual (seekTo lo maneja el hook)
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

    case 'PLAY_WAVE': {
      const { wave, queue } = action.payload
      if (queue.length === 0) return state
      // Todo en un solo dispatch atómico — currentIndex siempre correcto
      return {
        ...state,
        activeWave: wave,
        queue,
        currentTrack: queue[0],
        currentIndex: 0,
        currentTime: 0,
        duration: 0,
        isPlaying: true,
        isLoading: true,
      }
    }

    default:
      return state
  }
}