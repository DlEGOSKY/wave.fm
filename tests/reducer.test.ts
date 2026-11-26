import { describe, expect, it } from 'vitest'
import { playerReducer as reduce, initialPlayerState as empty } from '@/context/playerReducer'
import { WAVES } from '@/lib/waves'
const a = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', duration: 100, thumbnail: '' }
const b = { ...a, id: 'bbbbbbbbbbb' }
const started = () => reduce(empty, { type: 'PLAY_WAVE', payload: { wave: WAVES[0], queue: [a, b, a] } })
describe('queue invariants', () => {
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
