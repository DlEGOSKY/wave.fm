import { PlayerState, PlayerAction, Track, RepeatMode } from '@/types/wave'
import { shuffle } from '@/lib/utils'

export const initialPlayerState: PlayerState = {
  currentTrack: null, currentIndex: -1, queue: [], originalQueue: [],
  isPlaying: false, volume: 80, currentTime: 0, resumeAt: 0, duration: 0,
  activeWave: null, isLoading: false, isMuted: false, isShuffle: false,
  repeatMode: 'none', playbackRequested: false, playbackRevision: 0,
  playbackError: null, autoplayBlocked: false,
}
const unique = (tracks: Track[]) => Array.from(new Map(tracks.map(t => [t.id, t])).values())
function select(state: PlayerState, index: number): PlayerState {
  return { ...state, currentTrack: state.queue[index], currentIndex: index,
    currentTime: 0, resumeAt: 0, duration: 0, isPlaying: false, isLoading: true,
    playbackRequested: true, playbackRevision: state.playbackRevision + 1,
    playbackError: null, autoplayBlocked: false }
}
export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'PLAY_SELECTION': {
      const queue = unique(action.payload.queue)
      if (!queue.length) return state
      const index = queue.findIndex(track => track.id === action.payload.trackId)
      const restored = select({ ...state, queue, originalQueue: queue, activeWave: null, isShuffle: false }, Math.max(0, index))
      const seconds = action.payload.seconds
      return { ...restored, resumeAt: index >= 0 && typeof seconds === 'number' && Number.isFinite(seconds) ? Math.min(604800, Math.max(0, seconds)) : 0 }
    }
    case 'RESTORE_WAVE': {
      const queue = unique(action.payload.queue)
      if (!queue.length) return state
      const index = queue.findIndex(track => track.id === action.payload.trackId)
      const restored = select({ ...state, queue, originalQueue: queue, isShuffle: false, activeWave: action.payload.wave }, Math.max(0, index))
      const seconds = index >= 0 && Number.isFinite(action.payload.seconds) ? Math.max(0, action.payload.seconds) : 0
      return { ...restored, resumeAt: seconds }
    }
    case 'PLAY_WAVE': {
      const originalQueue = unique(action.payload.queue)
      if (!originalQueue.length) return state
      const queue = state.isShuffle ? shuffle(originalQueue) : originalQueue
      return select({ ...state, queue, originalQueue, activeWave: action.payload.wave }, 0)
    }
    case 'SET_TRACK': {
      const queue = state.queue.some(t => t.id === action.payload.id)
        ? state.queue : [...state.queue, action.payload]
      return select({ ...state, queue, originalQueue: unique([...state.originalQueue, action.payload]) },
        queue.findIndex(t => t.id === action.payload.id))
    }
    case 'SET_QUEUE': {
      const queue = unique(action.payload)
      const currentIndex = queue.findIndex(t => t.id === state.currentTrack?.id)
      return { ...state, queue, originalQueue: queue, currentIndex,
        currentTrack: currentIndex < 0 ? null : queue[currentIndex],
        ...(currentIndex < 0 ? { isPlaying: false, playbackRequested: false, isLoading: false } : {}) }
    }
    case 'APPEND_QUEUE':
      return { ...state, queue: unique([...state.queue, ...action.payload]),
        originalQueue: unique([...state.originalQueue, ...action.payload]) }
    case 'MOVE_QUEUED_TRACK': {
      const { id, toIndex } = action.payload
      const fromIndex = state.queue.findIndex(track => track.id === id)
      if (fromIndex < 0 || !Number.isInteger(toIndex) || toIndex < 0 || toIndex >= state.queue.length || fromIndex === toIndex) return state
      const queue = [...state.queue]
      queue.splice(toIndex, 0, queue.splice(fromIndex, 1)[0])
      // A manual order becomes the base order. Keep the current track reference,
      // time and playback revision so the YouTube engine does not reload it.
      return { ...state, queue, originalQueue: queue, isShuffle: false,
        currentIndex: queue.findIndex(track => track.id === state.currentTrack?.id) }
    }
    case 'TRACK_ENDED':
    case 'NEXT_TRACK': {
      if (!state.queue.length) return state
      if (action.type === 'TRACK_ENDED' && state.repeatMode === 'one') return select(state, state.currentIndex)
      if (state.currentIndex + 1 < state.queue.length) return select(state, state.currentIndex + 1)
      if (state.repeatMode === 'all') return select(state, 0)
      return { ...state, isPlaying: false, playbackRequested: false, isLoading: false }
    }
    case 'PREV_TRACK':
      if (!state.currentTrack) return state
      return select(state, state.currentTime > 3 ? state.currentIndex : Math.max(0, state.currentIndex - 1))
    case 'RETRY_TRACK':
      return state.currentTrack ? select(state, state.currentIndex) : state
    case 'REQUEST_PLAY':
      return { ...state, playbackRequested: action.payload, autoplayBlocked: false,
        playbackError: null, ...(!action.payload ? { isPlaying: false, isLoading: false } : {}) }
    case 'PLAYER_ERROR':
      return { ...state, playbackError: action.payload,
        ...(action.payload ? { isLoading: false, isPlaying: false, playbackRequested: false } : {}) }
    case 'AUTOPLAY_BLOCKED':
      return { ...state, autoplayBlocked: action.payload,
        ...(action.payload ? { isLoading: false, isPlaying: false, playbackRequested: false } : {}) }
    case 'TOGGLE_SHUFFLE': {
      const queue = state.isShuffle ? state.originalQueue : state.currentTrack
        ? [state.currentTrack, ...shuffle(state.queue.filter(t => t.id !== state.currentTrack?.id))]
        : shuffle(state.queue)
      return { ...state, isShuffle: !state.isShuffle, queue,
        currentIndex: queue.findIndex(t => t.id === state.currentTrack?.id) }
    }
    case 'TOGGLE_REPEAT': {
      const cycle: RepeatMode[] = ['none', 'all', 'one']
      return { ...state, repeatMode: cycle[(cycle.indexOf(state.repeatMode) + 1) % cycle.length] }
    }
    case 'SET_PLAYING': return { ...state, isPlaying: action.payload }
    case 'SET_VOLUME': return { ...state, volume: Math.max(0, Math.min(100, action.payload)) }
    case 'SET_CURRENT_TIME': return { ...state, currentTime: action.payload }
    case 'SET_DURATION': return { ...state, duration: action.payload }
    case 'SET_WAVE': return { ...state, activeWave: action.payload }
    case 'SET_LOADING': return { ...state, isLoading: action.payload }
    case 'SET_MUTED': return { ...state, isMuted: action.payload }
    default: return state
  }
}
