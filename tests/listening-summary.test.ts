import { expect, it } from 'vitest'
import { formatListeningTime, listeningSummary } from '@/lib/listening-summary'
const now = new Date(2026, 10, 29, 12).getTime()
const entry = (overrides = {}) => ({ waveId: 'night-drive', timestamp: new Date(2026, 10, 26, 15).getTime(), duration: 120, tracksPlayed: 2, ...overrides })
it('counts distinct recorded dates without presenting an old streak as current', () => {
  const result = listeningSummary([entry(), entry({ timestamp: new Date(2026, 10, 26, 19).getTime() }), entry({ timestamp: new Date(2026, 10, 27, 10).getTime() })], [], now)
  expect(result).toMatchObject({ days: 2, sessions: 3, seconds: 360, plays: 6 })
  expect(result.hours[15]).toBe(120)
  expect(result.hours[19]).toBe(120)
  expect(result.hours[10]).toBe(120)
})
it('orders waves by confirmed time rather than session count and excludes invalid records', () => {
  const result = listeningSummary([entry(), entry(), entry({ waveId: 'focus-deep', duration: 600 }), entry({ waveId: 'unknown', duration: 999 }), entry({ timestamp: now + 1 }), entry({ duration: NaN }), entry({ timestamp: -1 }), entry({ duration: 0 })], [], now)
  expect(result.topWaves.map(item => item.wave.id)).toEqual(['focus-deep', 'night-drive'])
  expect(result.topWaves[0]).toMatchObject({ seconds: 600, sessions: 1 })
  expect(result).toMatchObject({ seconds: 840, sessions: 3 })
})
it('labels channels from saved favorites independently from listening time', () => {
  const track = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Canal A', thumbnail: '', duration: 100 }
  const result = listeningSummary([], [track, { ...track, id: 'bbbbbbbbbbb' }, { ...track, id: 'ccccccccccc', channel: 'Canal B' }], now)
  expect(result.channels).toEqual([['Canal A', 2], ['Canal B', 1]])
  expect(result.seconds).toBe(0)
  expect(result.topWaves).toEqual([])
})
it('formats the available measured time with readable units', () => {
  expect([0, 59.9, 60, 3600, 3720].map(formatListeningTime)).toEqual(['0 s', '59 s', '1 min', '1 h', '1 h 2 min'])
})
