import { expect, it } from 'vitest'
import { recommendWaves } from '@/lib/wave-recommendations'
import { DEFAULT_SESSION, SavedWave, sessionKey } from '@/lib/wave-sessions'
const saved = (waveId: string): SavedWave => ({ id: sessionKey(waveId, DEFAULT_SESSION), waveId, name: 'Private custom name', options: DEFAULT_SESSION, updatedAt: 1, deleted: false })
it('shows no pretend personalization without explicit choices', () => {
  expect(recommendWaves([], [])).toEqual([])
  expect(recommendWaves([{ ...saved('night-drive'), deleted: true }, saved('unknown')], [])).toEqual([])
})
it('prioritizes shared favorite video IDs with a concrete reason', () => {
  const result = recommendWaves([], [{ id: 'TW9d8vYrVFQ', title: 'Unknown title', channel: '', thumbnail: '', duration: 0 }])
  expect(result.map(item => item.wave.id)).toEqual(['good-vibes', 'gym-mode'])
  expect(result.every(item => item.reason === 'Incluye un video de tus favoritos')).toBe(true)
})
it('excludes saved waves and explains comparable choices without revealing custom names', () => {
  const result = recommendWaves([saved('chill-wave')], [])
  expect(result.length).toBeGreaterThan(0)
  expect(result.length).toBeLessThanOrEqual(3)
  expect(result.some(item => item.wave.id === 'chill-wave')).toBe(false)
  expect(result[0].wave.id).toBe('jazz-cafe')
  expect(result[0].reason).toContain('Chill Wave')
  expect(JSON.stringify(result)).not.toContain('Private custom name')
})
it('is deterministic and removes suggestions when all editorial waves are saved', () => {
  const choices = ['night-drive', 'focus-deep', 'chill-wave', 'jazz-cafe', 'good-vibes', 'gym-mode'].map(saved)
  expect(recommendWaves(choices, [])).toEqual([])
  expect(recommendWaves(choices.slice(0, 2), [])).toEqual(recommendWaves(choices.slice(0, 2), []))
})
