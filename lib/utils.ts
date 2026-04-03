// === lib/utils.ts ===

// Convierte segundos a formato mm:ss para la barra de progreso y duración
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

// Parsea duración ISO 8601 de YouTube (PT3M22S) a segundos
// YouTube devuelve este formato en contentDetails.duration
export function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0
  const h = parseInt(match[1] ?? '0', 10)
  const m = parseInt(match[2] ?? '0', 10)
  const s = parseInt(match[3] ?? '0', 10)
  return h * 3600 + m * 60 + s
}

// Fisher-Yates shuffle — mezcla la cola de canciones al entrar a una wave
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Trunca un string a N caracteres con ellipsis — para el MiniPlayer
export function truncate(str: string, max: number): string {
  if (str.length <= max) return str
  return str.slice(0, max).trimEnd() + '…'
}

// Inyecta los colores de la wave activa como CSS custom properties en :root
// Esto permite que todos los componentes usen var(--wave-primary) etc.
export function applyWaveColors(colors: {
  primary: string
  secondary: string
  bg: string
  text: string
}): void {
  const root = document.documentElement
  root.style.setProperty('--wave-primary', colors.primary)
  root.style.setProperty('--wave-secondary', colors.secondary)
  root.style.setProperty('--wave-bg', colors.bg)
  root.style.setProperty('--wave-text', colors.text)
}
