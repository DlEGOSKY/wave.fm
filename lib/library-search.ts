import type { HistorialEntry } from '@/hooks/useHistorial'
import type { Track } from '@/types/wave'
import { getWaveById } from './waves'

export type FavoriteOrder = 'saved' | 'title' | 'channel'
export type HistoryOrder = 'newest' | 'oldest'
export const historySourceName = (waveId: string | null) => waveId === null ? 'Selección personal' : getWaveById(waveId)?.name ?? 'Wave no disponible'
const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true })
const dateFormatter = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
function matches(text: string, query: string) {
  const words = normalize(query.slice(0, 200)).trim().split(/\s+/).filter(Boolean)
  const value = normalize(text)
  return words.every(word => value.includes(word))
}
export function selectFavoriteTracks(tracks: Track[], query: string, order: FavoriteOrder) {
  const result = tracks.filter(track => matches(track.title + ' ' + track.channel, query))
  if (order === 'title') result.sort((a, b) => collator.compare(a.title, b.title))
  if (order === 'channel') result.sort((a, b) => collator.compare(a.channel, b.channel) || collator.compare(a.title, b.title))
  return result
}
export function selectHistoryEntries(entries: HistorialEntry[], query: string, order: HistoryOrder) {
  return entries.filter(entry => matches(entry.track.title + ' ' + entry.track.channel + ' ' +
    historySourceName(entry.waveId), query))
    .sort((a, b) => order === 'oldest' ? a.timestamp - b.timestamp : b.timestamp - a.timestamp)
}
export function historyDate(timestamp: number) {
  const date = new Date(timestamp)
  if (!Number.isFinite(date.getTime())) return { label: 'Fecha no disponible', dateTime: undefined }
  return {
    label: dateFormatter.format(date),
    dateTime: date.toISOString(),
  }
}
