// === context/playerReducer.ts ===
// Reducer puro — sin efectos secundarios. Toda la lógica de transición
// de estado del player vive aquí. Los efectos (play, pause, seek)
// los maneja useYouTubePlayer que escucha este estado.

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

export function playerReducer(
  state: PlayerState,
  action: PlayerAction
): PlayerState {
  switch (action.type) {
    case 'SET_TRACK':
      // Al cambiar de track, reseteamos el tiempo — el IFrame carga el nuevo video
      return { ...state, currentTrack: action.payload, currentTime: 0, duration: 0 }

    case 'SET_QUEUE':
      return { ...state, queue: action.payload }

    case 'APPEND_QUEUE':
      // Se llama cuando la cola llega a la mitad — agrega más tracks sin interrumpir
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
      // Avanza al siguiente track en la cola circular
      // Si no hay siguiente, permanece en el último (la cola se rellenará vía APPEND_QUEUE)
      if (!state.currentTrack || state.queue.length === 0) return state
      const currentIndex = state.queue.findIndex((t) => t.id === state.currentTrack!.id)
      const nextIndex = currentIndex + 1
      if (nextIndex >= state.queue.length) return state
      return {
        ...state,
        currentTrack: state.queue[nextIndex],
        currentTime: 0,
        duration: 0,
      }
    }

    case 'PREV_TRACK': {
      // Vuelve al track anterior — si estamos en el primero, no hace nada
      if (!state.currentTrack || state.queue.length === 0) return state
      const currentIndex = state.queue.findIndex((t) => t.id === state.currentTrack!.id)
      const prevIndex = currentIndex - 1
      if (prevIndex < 0) return state
      return {
        ...state,
        currentTrack: state.queue[prevIndex],
        currentTime: 0,
        duration: 0,
      }
    }

    default:
      return state
  }
}
