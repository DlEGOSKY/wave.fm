import { getWaveById } from './waves'

export interface SessionOptions { vocals: 'all' | 'instrumental'; entry: 0 | 1 | 2 }
export const DEFAULT_SESSION: SessionOptions = { vocals: 'all', entry: 0 }
export interface EditorialVideo { id: string; instrumental: boolean }
export interface EditorialWave {
  id: string
  moment: 'focus' | 'calm' | 'energy' | 'night'
  description: string
  texture: string
  videos: EditorialVideo[]
}
const instrumental = (...ids: string[]): EditorialVideo[] => ids.map(id => ({ id, instrumental: true }))
// Deliberate public video selections, checked against YouTube oEmbed on 2026-11-29.
// These IDs grant no audio/download rights. Playback always uses the visible YouTube player.
export const EDITORIAL_WAVES: EditorialWave[] = [
  { id: 'night-drive', moment: 'night', description: 'Sintetizadores cálidos, luces lejanas y un recorrido que baja las revoluciones.', texture: 'Synthwave · electrónica · jazz espacial', videos: instrumental('8GW6sLrK40k', '_Ci0Kgdpgsw', 'DUzQadS3aJ0', 'p_wcC1l1cLk', 'GWYkh1IX4PE', 'yi2B0PFj-OQ') },
  { id: 'focus-deep', moment: 'focus', description: 'Beats discretos y melodías sin voces para acompañar una sola tarea.', texture: 'Lo-fi · piano · beats instrumentales', videos: instrumental('hebk7pJ4xhE', 'Djz-AXDO27Q', 'GvvB6bZM0vY', 'gwDoRPcPxtc', 'YrcyW38bUVI', 'pof6SbQwgMs') },
  { id: 'chill-wave', moment: 'calm', description: 'Una pausa suave entre texturas de agua, beats lentos y una selección larga para descansar.', texture: 'Chillhop · ambient · tempo suave', videos: instrumental('GvvB6bZM0vY', 'Djz-AXDO27Q', 'OfJtRuEhHmE', 'YrcyW38bUVI', 'pof6SbQwgMs', 'gwDoRPcPxtc') },
  { id: 'jazz-cafe', moment: 'calm', description: 'Una mesa junto a la ventana: jazz, grooves suaves y sesiones para quedarse un rato.', texture: 'Jazzhop · café · sesiones largas', videos: instrumental('QyGbnE-RHKA', 'Liv0MXUPiqo', 'DUzQadS3aJ0', 'pof6SbQwgMs', 'gwDoRPcPxtc', 'YrcyW38bUVI') },
  { id: 'good-vibes', moment: 'energy', description: 'Melodías luminosas y electrónica con impulso. Elige si hoy te acompañan las voces.', texture: 'Electronic pop · house melódico', videos: [{ id: 'K4DyBUG242c', instrumental: false }, { id: '3nQNiWdeH2Q', instrumental: false }, ...instrumental('TW9d8vYrVFQ', 'x_OwcYTNbHs', 'n4tK7LYFxI0', 'p7nIEJ1vpFM')] },
  { id: 'gym-mode', moment: 'energy', description: 'Un arranque enérgico, bajos marcados y electrónica instrumental para entrar en movimiento.', texture: 'Progressive house · glitch hop · drumstep', videos: instrumental('TW9d8vYrVFQ', 'J2X5mJ3HDYE', 'jK2aIUmmdP4', 'p7ZsBPK656s', 'n4tK7LYFxI0', 'x_OwcYTNbHs') },
]
export const getEditorialWave = (id: string) => EDITORIAL_WAVES.find(wave => wave.id === id)
export function parseSessionOptions(params: Pick<URLSearchParams, 'get'>): SessionOptions {
  const entry = Number(params.get('entry'))
  return { vocals: params.get('vocals') === 'instrumental' ? 'instrumental' : 'all', entry: entry === 1 || entry === 2 ? entry : 0 }
}
export function isSessionOptions(value: unknown): value is SessionOptions {
  if (!value || typeof value !== 'object') return false
  const v = value as SessionOptions
  return ['all', 'instrumental'].includes(v.vocals) && [0, 1, 2].includes(v.entry)
}
export function sessionKey(waveId: string, options: SessionOptions) { return `${waveId}:${options.vocals}:${options.entry}` }
export function waveHref(waveId: string, options: SessionOptions = DEFAULT_SESSION) {
  const params = new URLSearchParams()
  if (options.vocals !== 'all') params.set('vocals', options.vocals)
  if (options.entry) params.set('entry', String(options.entry))
  return `/wave/${encodeURIComponent(waveId)}${params.size ? `?${params}` : ''}`
}
export function editorialSelection(profile: EditorialWave, options: SessionOptions) {
  const videos = profile.videos.filter(video => options.vocals !== 'instrumental' || video.instrumental)
  const offset = options.entry % Math.max(1, videos.length)
  return [...videos.slice(offset), ...videos.slice(0, offset)]
}
export interface SavedWave {
  id: string; waveId: string; name: string; options: SessionOptions; updatedAt: number; deleted: boolean
}
export function isSavedWave(value: unknown): value is SavedWave {
  if (!value || typeof value !== 'object') return false
  const v = value as SavedWave
  return !!getEditorialWave(v.waveId) && !!getWaveById(v.waveId) && isSessionOptions(v.options) &&
    v.id === sessionKey(v.waveId, v.options) && typeof v.name === 'string' && v.name.trim().length > 0 && v.name.length <= 80 &&
    Number.isSafeInteger(v.updatedAt) && v.updatedAt > 0 && typeof v.deleted === 'boolean'
}
export function mergeSavedWaves(local: SavedWave[], remote: SavedWave[]) {
  const merged = new Map<string, SavedWave>()
  for (const wave of [...local, ...remote].filter(isSavedWave)) {
    const old = merged.get(wave.id)
    if (!old || wave.updatedAt > old.updatedAt || (wave.updatedAt === old.updatedAt && wave.deleted)) merged.set(wave.id, wave)
  }
  return [...merged.values()].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 200)
}
export interface WaveCheckpoint { waveId: string; options: SessionOptions; trackId: string; seconds: number; updatedAt: number }
export function isCheckpoint(value: unknown): value is WaveCheckpoint {
  if (!value || typeof value !== 'object') return false
  const v = value as WaveCheckpoint
  return !!getEditorialWave(v.waveId) && isSessionOptions(v.options) && typeof v.trackId === 'string' && /^[\w-]{11}$/.test(v.trackId) &&
    Number.isFinite(v.seconds) && v.seconds >= 0 && v.seconds <= 604800 && Number.isSafeInteger(v.updatedAt) && v.updatedAt > 0
}
