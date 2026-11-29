import { describe, expect, it } from 'vitest'
import { playerReducer as reduce, initialPlayerState as empty } from '@/context/playerReducer'
import { WAVES } from '@/lib/waves'
const a = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', duration: 100, thumbnail: '' }
const b = { ...a, id: 'bbbbbbbbbbb' }
const started = () => reduce(empty, { type: 'PLAY_WAVE', payload: { wave: WAVES[0], queue: [a, b, a] } })
describe('queue invariants', () => {
  it('starts a personal collection atomically without inheriting a wave or its queue', () => {
    const c = { ...a, id: 'ccccccccccc', title: 'C' }
    const state = reduce(started(), { type: 'PLAY_SELECTION', payload: { queue: [b, c, b], trackId: c.id } })
    expect(state.queue).toEqual([b, c])
    expect(state.currentTrack).toBe(c)
    expect(state.currentIndex).toBe(1)
    expect(state.activeWave).toBeNull()
    expect(state.isShuffle).toBe(false)
    expect(state.playbackRequested).toBe(true)
    expect(reduce(state, { type: 'PLAY_SELECTION', payload: { queue: [] } })).toBe(state)
  })
  it('moves a queued track while preserving playback and updating the next track', () => {
    const c = { ...a, id: 'ccccccccccc', title: 'C' }
    const playing = { ...reduce(empty, { type: 'PLAY_WAVE', payload: { wave: WAVES[0], queue: [a, b, c] } }), isPlaying: true, currentTime: 42, duration: 100 }
    const moved = reduce(playing, { type: 'MOVE_QUEUED_TRACK', payload: { id: c.id, toIndex: 1 } })
    expect(moved.queue.map(track => track.id)).toEqual([a.id, c.id, b.id])
    expect(moved.currentTrack).toBe(playing.currentTrack)
    expect(moved.currentTime).toBe(42)
    expect(moved.isPlaying).toBe(true)
    expect(moved.playbackRevision).toBe(playing.playbackRevision)
    expect(reduce(moved, { type: 'NEXT_TRACK' }).currentTrack).toEqual(c)
    const currentMoved = reduce(moved, { type: 'MOVE_QUEUED_TRACK', payload: { id: a.id, toIndex: 2 } })
    expect(currentMoved.currentIndex).toBe(2)
    expect(currentMoved.currentTrack).toBe(playing.currentTrack)
  })
  it('uses manual order after shuffle and ignores stale or invalid moves', () => {
    const shuffled = reduce(started(), { type: 'TOGGLE_SHUFFLE' })
    const moved = reduce(shuffled, { type: 'MOVE_QUEUED_TRACK', payload: { id: a.id, toIndex: 1 } })
    expect(moved.isShuffle).toBe(false)
    expect(moved.originalQueue).toEqual(moved.queue)
    expect(reduce(reduce(moved, { type: 'TOGGLE_SHUFFLE' }), { type: 'TOGGLE_SHUFFLE' }).queue).toEqual(moved.queue)
    for (const payload of [{ id: 'missing', toIndex: 0 }, { id: a.id, toIndex: -1 }, { id: a.id, toIndex: 99 }, { id: a.id, toIndex: NaN }]) {
      expect(reduce(moved, { type: 'MOVE_QUEUED_TRACK', payload })).toBe(moved)
    }
  })
  it('selects outside the queue atomically and deduplicates append', () => {
    const c = { ...a, id: 'ccccccccccc' }
    let state = reduce(started(), { type: 'SET_TRACK', payload: c })
    state = reduce(state, { type: 'APPEND_QUEUE', payload: [a, c] })
    expect(state.queue).toHaveLength(3)
    expect(state.queue[state.currentIndex]).toEqual(c)
    expect(state.originalQueue).toHaveLength(3)
  })
  it('repeats a single-element queue by issuing a new playback revision', () => {
    let state = reduce(empty, { type: 'PLAY_WAVE', payload: { wave: WAVES[0], queue: [a] } })
    state = reduce(state, { type: 'TOGGLE_REPEAT' })
    const next = reduce(state, { type: 'TRACK_ENDED' })
    expect(next.currentTrack).toEqual(a)
    expect(next.playbackRevision).toBe(state.playbackRevision + 1)
  })
  it('stops at the end without repeat and restores shuffle selection', () => {
    let state = reduce(started(), { type: 'SET_TRACK', payload: b })
    state = reduce(state, { type: 'TOGGLE_SHUFFLE' })
    state = reduce(state, { type: 'TOGGLE_SHUFFLE' })
    expect(state.queue[state.currentIndex]).toEqual(b)
    state = reduce(state, { type: 'TRACK_ENDED' })
    expect(state.playbackRequested).toBe(false)
    expect(state.isLoading).toBe(false)
  })
})
