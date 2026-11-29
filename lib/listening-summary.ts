import { MoodEntry, Track } from '@/types/wave'
import { isMoodEntry } from './local-store'
import { getWaveById } from './waves'

export function formatListeningTime(seconds: number) {
  const total = Math.floor(seconds)
  if (total < 60) return total + ' s'
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total % 3600 / 60)
  return hours ? hours + ' h' + (minutes ? ' ' + minutes + ' min' : '') : minutes + ' min'
}
export function listeningSummary(entries: MoodEntry[], favorites: Track[], now = Date.now()) {
  const valid = entries.filter(entry => isMoodEntry(entry) && entry.timestamp > 0 && entry.timestamp <= now && Number.isFinite(new Date(entry.timestamp).getTime()) && !!getWaveById(entry.waveId) && entry.duration > 0)
  const waves = new Map<string, { seconds: number; sessions: number }>()
  const days = new Set<string>()
  const hours = Array<number>(24).fill(0)
  let seconds = 0
  let plays = 0
  const add = (a: number, b: number) => Math.min(a + b, Number.MAX_SAFE_INTEGER)
  for (const entry of valid) {
    const date = new Date(entry.timestamp)
    days.add([date.getFullYear(), date.getMonth(), date.getDate()].join('-'))
    hours[date.getHours()] = add(hours[date.getHours()], entry.duration)
    seconds = add(seconds, entry.duration)
    plays = add(plays, entry.tracksPlayed)
    const old = waves.get(entry.waveId) ?? { seconds: 0, sessions: 0 }
    waves.set(entry.waveId, { seconds: add(old.seconds, entry.duration), sessions: old.sessions + 1 })
  }
  const channels = new Map<string, number>()
  for (const favorite of favorites) {
    const channel = favorite.channel.trim() || 'Canal sin nombre'
    channels.set(channel, (channels.get(channel) ?? 0) + 1)
  }
  return {
    seconds, plays, days: days.size, sessions: valid.length, hours,
    topWaves: [...waves].map(([id, value]) => ({ wave: getWaveById(id)!, ...value })).sort((a, b) => b.seconds - a.seconds || b.sessions - a.sessions || a.wave.id.localeCompare(b.wave.id)).slice(0, 5),
    channels: [...channels].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')).slice(0, 5),
  }
}
