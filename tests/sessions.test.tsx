import React, { useLayoutEffect } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SESSION, EDITORIAL_WAVES, editorialSelection, isCheckpoint, isSavedWave, mergeSavedWaves, parseSessionOptions, sessionKey, waveHref } from '@/lib/wave-sessions'
import { useSavedWaves } from '@/hooks/useSavedWaves'
import { CHECKPOINTS_KEY, useCheckpointRecorder } from '@/hooks/useWaveCheckpoints'
import { WaveQueueProvider, useWaveQueue } from '@/context/WaveQueueContext'
import { PlayerProvider, usePlayer } from '@/context/PlayerContext'
import { fetchRelated, fetchWavePlaylist } from '@/lib/api'
import { WAVES } from '@/lib/waves'
import { playerReducer, initialPlayerState } from '@/context/playerReducer'
vi.mock('@/lib/api', () => ({ fetchWavePlaylist: vi.fn(), fetchRelated: vi.fn() }))
const track = { id: 'aaaaaaaaaaa', title: 'Test', channel: 'Fixture', thumbnail: '', duration: 100 }
const definition = { id: 'night-drive:all:0', waveId: 'night-drive', name: 'Mi noche', options: DEFAULT_SESSION, updatedAt: 100, deleted: false }
let library: ReturnType<typeof useSavedWaves>
let player: ReturnType<typeof usePlayer>
let queue: ReturnType<typeof useWaveQueue>
function LibraryProbe() { const value = useSavedWaves(); useLayoutEffect(() => { library = value }); return null }
function Recorder() {
  const p = usePlayer(); const q = useWaveQueue()
  useLayoutEffect(() => { player = p; queue = q })
  useCheckpointRecorder()
  return null
}
beforeEach(() => { localStorage.clear(); vi.mocked(fetchWavePlaylist).mockReset(); vi.mocked(fetchRelated).mockReset() })
afterEach(() => { cleanup(); vi.useRealTimers() })
describe('session definitions and links', () => {
  it('round-trips settings and normalizes unknown URL values', () => {
    const options = { vocals: 'instrumental' as const, entry: 2 as const }
    expect(parseSessionOptions(new URL(waveHref('night-drive', options), 'https://example.test').searchParams)).toEqual(options)
    expect(parseSessionOptions(new URLSearchParams('vocals=anything&entry=-10'))).toEqual(DEFAULT_SESSION)
    expect(isSavedWave({ ...definition, options: { vocals: 'all', entry: 10 } })).toBe(false)
    expect(isSavedWave({ ...definition, id: 'mismatched' })).toBe(false)
    expect(isCheckpoint({ waveId: 'night-drive', options, trackId: track.id, seconds: -2, updatedAt: 100 })).toBe(false)
  })
  it('filters vocals and rotates without duplicating or losing eligible videos', () => {
    const good = EDITORIAL_WAVES.find(wave => wave.id === 'good-vibes')!
    const filtered = editorialSelection(good, { vocals: 'instrumental', entry: 2 })
    expect(filtered).toHaveLength(4)
    expect(filtered.every(video => video.instrumental)).toBe(true)
    expect(filtered[0].id).toBe('n4tK7LYFxI0')
    expect(new Set(filtered.map(video => video.id))).toEqual(new Set(good.videos.filter(video => video.instrumental).map(video => video.id)))
    expect(editorialSelection(good, { vocals: 'all', entry: 1 })[0]).toEqual(good.videos[1])
    for (const wave of EDITORIAL_WAVES) expect(new Set(wave.videos.map(video => video.id)).size).toBe(wave.videos.length)
  })
  it('keeps newer edits and deletion tombstones against old devices', () => {
    const deleted = { ...definition, updatedAt: 200, deleted: true }
    expect(mergeSavedWaves([deleted], [definition])).toEqual([deleted])
    expect(mergeSavedWaves([definition], [{ ...definition, name: 'Otro nombre', updatedAt: 300 }])[0].name).toBe('Otro nombre')
    expect(mergeSavedWaves([{ ...definition, updatedAt: 200 }], [deleted])[0].deleted).toBe(true)
  })
  it('persists named definitions and retains removal for subsequent synchronization', () => {
    render(<LibraryProbe />)
    act(() => library.save('night-drive', 'Mi noche', DEFAULT_SESSION))
    expect(library.saved[0].name).toBe('Mi noche')
    act(() => library.remove(sessionKey('night-drive', DEFAULT_SESSION)))
    expect(library.saved).toEqual([])
    expect(JSON.parse(localStorage.getItem('wavefm:saved-waves:v1')!)[0].deleted).toBe(true)
  })
})
describe('real resume command and confirmed checkpoints', () => {
  it('restores an available track and resets missing tracks safely', () => {
    const state = playerReducer(initialPlayerState, { type: 'RESTORE_WAVE', payload: { wave: WAVES[0], queue: [track], trackId: track.id, seconds: 42 } })
    expect(state.resumeAt).toBe(42)
    expect(state.isPlaying).toBe(false)
    expect(state.playbackRequested).toBe(true)
    expect(playerReducer(state, { type: 'NEXT_TRACK' }).resumeAt).toBe(42)
    expect(playerReducer(state, { type: 'RETRY_TRACK' }).resumeAt).toBe(0)
    const missing = playerReducer(state, { type: 'RESTORE_WAVE', payload: { wave: WAVES[0], queue: [track], trackId: 'bbbbbbbbbbb', seconds: 42 } })
    expect(missing.resumeAt).toBe(0)
  })
  it('does not checkpoint failed/unconfirmed playback; preserves confirmed time on pause', async () => {
    vi.useFakeTimers()
    vi.mocked(fetchWavePlaylist).mockResolvedValue({ wave: WAVES[0], tracks: [track], fromCache: false })
    render(<PlayerProvider><WaveQueueProvider><Recorder /></WaveQueueProvider></PlayerProvider>)
    await act(async () => { await queue.enterWave('night-drive') })
    act(() => player.dispatch({ type: 'SET_CURRENT_TIME', payload: 12 }))
    act(() => vi.advanceTimersByTime(6000))
    expect(localStorage.getItem(CHECKPOINTS_KEY)).toBeNull()
    act(() => player.dispatch({ type: 'SET_PLAYING', payload: true }))
    act(() => player.dispatch({ type: 'SET_CURRENT_TIME', payload: 42 }))
    act(() => player.pause())
    expect(JSON.parse(localStorage.getItem(CHECKPOINTS_KEY)!)[0].seconds).toBe(42)
    const recordedAt = JSON.parse(localStorage.getItem(CHECKPOINTS_KEY)!)[0].updatedAt
    act(() => vi.advanceTimersByTime(15000))
    expect(JSON.parse(localStorage.getItem(CHECKPOINTS_KEY)!)[0].updatedAt).toBe(recordedAt)
    expect(fetchRelated).not.toHaveBeenCalled()
  })
  it('keeps the latest options when an older selection completes late', async () => {
    const pending: Array<(response: Awaited<ReturnType<typeof fetchWavePlaylist>>) => void> = []
    vi.mocked(fetchWavePlaylist).mockImplementation(() => new Promise(resolve => pending.push(resolve)))
    render(<PlayerProvider><WaveQueueProvider><Recorder /></WaveQueueProvider></PlayerProvider>)
    act(() => { void queue.enterWave('good-vibes', true, DEFAULT_SESSION) })
    act(() => { void queue.enterWave('good-vibes', true, { vocals: 'instrumental', entry: 1 }) })
    const response = { wave: WAVES.find(wave => wave.id === 'good-vibes')!, tracks: [track], fromCache: false }
    await act(async () => pending[1](response))
    await act(async () => pending[0](response))
    expect(queue.session?.options).toEqual({ vocals: 'instrumental', entry: 1 })
  })
})
