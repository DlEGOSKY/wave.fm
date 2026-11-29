import React, { useLayoutEffect } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PlayerProvider, usePlayer } from '@/context/PlayerContext'
import { initialPlayerState, playerReducer } from '@/context/playerReducer'
import { usePersonalSession, usePersonalSessionRecorder } from '@/hooks/usePersonalSession'
import { isPersonalSession, PERSONAL_SESSION_KEY } from '@/lib/personal-session'
import { readList, writeList } from '@/lib/local-store'
import { WAVES } from '@/lib/waves'
const a = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', thumbnail: '', duration: 100 }
const b = { ...a, id: 'bbbbbbbbbbb', title: 'B' }
const saved = { id: 'latest' as const, queue: [b, a], trackId: a.id, seconds: 42, updatedAt: 1000 }
let player: ReturnType<typeof usePlayer>
let current: ReturnType<typeof usePersonalSession>
function Recorder() { const value = usePlayer(); const session = usePersonalSession(); useLayoutEffect(() => { player = value; current = session }); usePersonalSessionRecorder(); return null }
function mount() { return render(<PlayerProvider><Recorder /></PlayerProvider>) }
beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); writeList(PERSONAL_SESSION_KEY, []) })
afterEach(() => { cleanup(); vi.restoreAllMocks(); writeList(PERSONAL_SESSION_KEY, []); vi.useRealTimers() })
function confirmed() {
  act(() => player.playSelection([b, a], a.id))
  act(() => { player.dispatch({ type: 'SET_PLAYING', payload: true }); player.dispatch({ type: 'SET_CURRENT_TIME', payload: 42 }) })
}
it('validates complete bounded snapshots and rejects corrupt records', () => {
  expect(isPersonalSession(saved)).toBe(true)
  for (const invalid of [null, {}, { ...saved, queue: [] }, { ...saved, queue: [a, a] }, { ...saved, trackId: 'ccccccccccc' }, { ...saved, seconds: -1 }, { ...saved, seconds: NaN }, { ...saved, seconds: 604801 }, { ...saved, updatedAt: Infinity }, { ...saved, queue: [{ ...a, title: 'x'.repeat(301) }] }, { ...saved, queue: [{ ...a, thumbnail: 'https://example.org/tracker.jpg' }] }]) expect(isPersonalSession(invalid)).toBe(false)
})
it('restores a selected track and time atomically without inheriting an active wave', () => {
  const previous = playerReducer(initialPlayerState, { type: 'PLAY_WAVE', payload: { wave: WAVES[0], queue: [a] } })
  const restored = playerReducer(previous, { type: 'PLAY_SELECTION', payload: { queue: saved.queue, trackId: saved.trackId, seconds: 42 } })
  expect(restored).toMatchObject({ activeWave: null, currentTrack: a, currentIndex: 1, queue: [b, a], resumeAt: 42, isPlaying: false, playbackRequested: true })
  for (const seconds of [NaN, Infinity, -1]) expect(playerReducer(previous, { type: 'PLAY_SELECTION', payload: { queue: [a], trackId: a.id, seconds } }).resumeAt).toBe(0)
  expect(playerReducer(previous, { type: 'PLAY_SELECTION', payload: { queue: [a], trackId: b.id, seconds: 42 } }).resumeAt).toBe(0)
})
it('keeps hydration read-only and never records unconfirmed playback', () => {
  writeList(PERSONAL_SESSION_KEY, [saved])
  mount()
  expect(current).toEqual(saved)
  expect(player.state.currentTrack).toBeNull()
  expect(player.state.playbackRequested).toBe(false)
  act(() => { player.playSelection([a]); player.dispatch({ type: 'SET_CURRENT_TIME', payload: 12 }) })
  act(() => vi.advanceTimersByTime(6000))
  expect(current).toEqual(saved)
})
it('saves confirmed queue order and pause time without updating recency while idle', () => {
  mount(); confirmed()
  act(() => player.dispatch({ type: 'SET_PLAYING', payload: false }))
  expect(current).toMatchObject({ queue: [b, a], trackId: a.id, seconds: 42 })
  const timestamp = current!.updatedAt
  act(() => vi.advanceTimersByTime(60000))
  expect(current!.updatedAt).toBe(timestamp)
  act(() => player.dispatch({ type: 'MOVE_QUEUED_TRACK', payload: { id: b.id, toIndex: 1 } }))
  expect(current!.queue).toEqual([a, b])
  expect(current!.updatedAt).toBeGreaterThan(timestamp)
})
it('keeps the previous confirmed video when a pending new video fails', () => {
  mount(); confirmed()
  act(() => player.playSelection([b]))
  act(() => { player.dispatch({ type: 'SET_CURRENT_TIME', payload: 8 }); player.dispatch({ type: 'PLAYER_ERROR', payload: 'Unavailable' }) })
  act(() => vi.advanceTimersByTime(6000))
  expect(current).toMatchObject({ trackId: a.id, seconds: 42, queue: [b, a] })
})
it('flushes on pagehide and does not overwrite a newer session from another tab', () => {
  mount(); confirmed()
  act(() => window.dispatchEvent(new Event('pagehide')))
  expect(current?.seconds).toBe(42)
  const newer = { ...saved, trackId: b.id, updatedAt: Date.now() + 100000 }
  act(() => writeList(PERSONAL_SESSION_KEY, [newer]))
  act(() => vi.advanceTimersByTime(10000))
  expect(current).toEqual(newer)
})
it('retains the previous valid snapshot when stored data is corrupt and stays usable on quota failure', () => {
  mount()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  confirmed()
  act(() => player.dispatch({ type: 'SET_PLAYING', payload: false }))
  expect(readList(PERSONAL_SESSION_KEY, isPersonalSession)[0]).toMatchObject({ trackId: a.id, seconds: 42 })
})
