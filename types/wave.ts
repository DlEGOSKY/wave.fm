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

// Estado global del player — vive en PlayerContext
export interface PlayerState {
  currentTrack: Track | null
  currentIndex: number   // índice explícito en la cola — evita buscar por ID
  queue: Track[]
  isPlaying: boolean
  volume: number        // 0-100
  currentTime: number   // segundos reproducidos — actualizado por el IFrame
  duration: number      // duración total del track actual
  activeWave: Wave | null
  isLoading: boolean
  isMuted: boolean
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
  | { type: 'PREV_TRACK' }
  | { type: 'APPEND_QUEUE'; payload: Track[] }
  | { type: 'PLAY_WAVE'; payload: { wave: Wave; queue: Track[] } }

// Entrada de mood tracking — guardada en localStorage
export interface MoodEntry {
  waveId: string
  timestamp: number    // epoch ms — para ordenar por hora del día
  duration: number     // segundos en la wave — para estadísticas
  tracksPlayed: number
}