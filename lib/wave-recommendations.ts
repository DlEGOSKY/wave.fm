import { Track, Wave } from '@/types/wave'
import { EDITORIAL_WAVES, getEditorialWave, isSavedWave, SavedWave } from './wave-sessions'
import { getWaveById } from './waves'

export interface WaveRecommendation { wave: Wave; reason: string; score: number }
export function recommendWaves(saved: SavedWave[], favorites: Track[]): WaveRecommendation[] {
  const choices = saved.filter(item => !item.deleted && isSavedWave(item))
  const savedIds = new Set(choices.map(item => item.waveId))
  const favoriteIds = new Set(favorites.map(item => item.id))
  return EDITORIAL_WAVES.flatMap(profile => {
    const wave = getWaveById(profile.id)
    if (!wave || savedIds.has(profile.id)) return []
    const overlap = profile.videos.filter(video => favoriteIds.has(video.id)).length
    if (overlap) return [{ wave, score: 100 + overlap, reason: 'Incluye ' + (overlap === 1 ? 'un video de tus favoritos' : overlap + ' videos de tus favoritos') }]
    const related = choices.map(choice => {
      const source = getWaveById(choice.waveId)!
      const sameMoment = getEditorialWave(source.id)?.moment === profile.moment
      const distance = Math.abs(source.energy - wave.energy)
      return { score: sameMoment ? 20 : distance <= 1 ? 5 - distance : 0, source, sameMoment }
    }).sort((a, b) => b.score - a.score)[0]
    if (!related?.score) return []
    return [{ wave, score: related.score, reason: related.sameMoment ? 'Para el mismo momento que ' + related.source.name : 'Energía cercana a ' + related.source.name }]
  }).sort((a, b) => b.score - a.score || EDITORIAL_WAVES.findIndex(item => item.id === a.wave.id) - EDITORIAL_WAVES.findIndex(item => item.id === b.wave.id)).slice(0, 3)
}
