import { expect, it } from 'vitest'
import { historyDate, selectFavoriteTracks, selectHistoryEntries } from '@/lib/library-search'
const a = { id: 'aaaaaaaaaaa', title: 'Árbol 10', channel: 'Canal Sur', duration: 100, thumbnail: '' }
const b = { ...a, id: 'bbbbbbbbbbb', title: 'Árbol 2', channel: 'Canal Norte' }
const c = { ...a, id: 'ccccccccccc', title: 'Mar abierto' }

it('matches words across title and channel without accents or case, and keeps source order', () => {
  const tracks = [c, a, b]
  expect(selectFavoriteTracks(tracks, '  ARBOL  sur  ', 'saved')).toEqual([a])
  expect(selectFavoriteTracks(tracks, 'inexistente', 'saved')).toEqual([])
  expect(selectFavoriteTracks(tracks, '  ', 'saved')).toEqual(tracks)
  expect(tracks).toEqual([c, a, b])
})
it('sorts naturally by title or channel while leaving the saved list unchanged', () => {
  const tracks = [c, a, b]
  expect(selectFavoriteTracks(tracks, '', 'title')).toEqual([b, a, c])
  expect(selectFavoriteTracks(tracks, '', 'channel')).toEqual([b, a, c])
  expect(selectFavoriteTracks(tracks, '', 'saved')).toEqual([c, a, b])
})
it('preserves repeated history events and filters by their own wave context', () => {
  const first = { track: a, waveId: 'night-drive', timestamp: 1000 }
  const second = { track: a, waveId: null, timestamp: 3000 }
  const third = { track: b, waveId: 'focus-deep', timestamp: 2000 }
  const entries = [first, second, third]
  expect(selectHistoryEntries(entries, '', 'newest')).toEqual([second, third, first])
  expect(selectHistoryEntries(entries, '', 'oldest')).toEqual([first, third, second])
  expect(selectHistoryEntries(entries, 'night arbol', 'newest')).toEqual([first])
  expect(selectHistoryEntries(entries, 'seleccion personal', 'oldest')).toEqual([second])
  expect(entries).toEqual([first, second, third])
})
it('retains stable timestamp order and distinguishes unavailable waves from personal selections', () => {
  const entries = [{ track: a, waveId: 'missing', timestamp: 1 }, { track: b, waveId: null, timestamp: 1 }]
  expect(selectHistoryEntries(entries, '', 'newest')).toEqual(entries)
  expect(selectHistoryEntries(entries, 'no disponible', 'newest')).toEqual([entries[0]])
  expect(selectHistoryEntries(entries, 'personal', 'newest')).toEqual([entries[1]])
  expect(selectHistoryEntries(entries, 'arbol norte', 'oldest')).toEqual([entries[1]])
})
it('shows a full timestamp and safely handles dates outside the browser range', () => {
  expect(historyDate(1795953600000).dateTime).toBe(new Date(1795953600000).toISOString())
  expect(historyDate(1795953600000).label).toContain('2026')
  expect(historyDate(1e100)).toEqual({ label: 'Fecha no disponible', dateTime: undefined })
})
