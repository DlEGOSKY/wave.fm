// === types/wave.ts ===

// Representa una pista de audio obtenida de YouTube
export interface Track {
  id: string          // YouTube video ID — se usa para el IFrame Player
  title: string
  channel: string
  thumbnail: string   // URL del thumbnail HD de YouTube
  duration: number    // duración en segundos — para la barra de progreso
}

// Paleta de colores que cada wave inyecta en el DOM
export interface WaveColor {
  primary: string     // color dominante — barras de energía, progreso, acentos
  secondary: string   // color de acento claro — texto destacado
  bg: string          // fondo del player — casi negro con tono de la wave
  text: string        // texto principal sobre el fondo de la wave
}

// Configuración completa de una wave — definida en lib/waves.ts
export interface Wave {
  id: string
  name: string
  tagline: string
  query: string[]             // queries para YouTube Data API — múltiples para variedad
  energy: 1 | 2 | 3 | 4 | 5  // nivel de energía — controla las barras visuales
  color: WaveColor
  gradient: string            // CSS gradient para la WaveCard en el home
  mood: string                // mood asociado — se guarda en MoodTracking
}

// Modos de repetición
export type RepeatMode = 'none' | 'one' | 'all'

// Estado global del player — vive en PlayerContext
export interface PlayerState {
  currentTrack: Track | null
  currentIndex: number   // índice explícito en la cola
  queue: Track[]
  originalQueue: Track[] // cola sin mezclar — para desactivar shuffle
  isPlaying: boolean
  volume: number
  currentTime: number
  resumeAt: number
  duration: number
  activeWave: Wave | null
  isLoading: boolean
  isMuted: boolean
  isShuffle: boolean
  repeatMode: RepeatMode
  playbackRequested: boolean
  playbackRevision: number
  playbackError: string | null
  autoplayBlocked: boolean
}

// Acciones del playerReducer
export type PlayerAction =
  | { type: 'SET_TRACK'; payload: Track }
  | { type: 'SET_QUEUE'; payload: Track[] }
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'SET_CURRENT_TIME'; payload: number }
  | { type: 'SET_DURATION'; payload: number }
  | { type: 'SET_WAVE'; payload: Wave }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_MUTED'; payload: boolean }
  | { type: 'NEXT_TRACK' }
  | { type: 'TRACK_ENDED' }
  | { type: 'REQUEST_PLAY'; payload: boolean }
  | { type: 'RETRY_TRACK' }
  | { type: 'PLAYER_ERROR'; payload: string | null }
  | { type: 'AUTOPLAY_BLOCKED'; payload: boolean }
  | { type: 'PREV_TRACK' }
  | { type: 'APPEND_QUEUE'; payload: Track[] }
  | { type: 'MOVE_QUEUED_TRACK'; payload: { id: string; toIndex: number } }
  | { type: 'PLAY_WAVE'; payload: { wave: Wave; queue: Track[] } }
  | { type: 'PLAY_SELECTION'; payload: { queue: Track[]; trackId?: string; seconds?: number } }
  | { type: 'RESTORE_WAVE'; payload: { wave: Wave; queue: Track[]; trackId: string; seconds: number } }
  | { type: 'TOGGLE_SHUFFLE' }
  | { type: 'TOGGLE_REPEAT' }

// Entrada de mood tracking — guardada en localStorage
export interface MoodEntry {
  waveId: string
  timestamp: number    // epoch ms — para ordenar por hora del día
  duration: number     // segundos en la wave — para estadísticas
  tracksPlayed: number
}
