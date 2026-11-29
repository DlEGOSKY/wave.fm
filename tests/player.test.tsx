import React, { StrictMode, useLayoutEffect } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PlayerProvider, usePlayer } from '@/context/PlayerContext'
import { useYouTubePlayer } from '@/hooks/useYouTubePlayer'
import { loadYouTubeSDK } from '@/lib/youtube-sdk'
import { WAVES } from '@/lib/waves'
vi.mock('@/lib/youtube-sdk', () => ({ loadYouTubeSDK: vi.fn() }))
const a = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', duration: 100, thumbnail: '' }
const b = { ...a, id: 'bbbbbbbbbbb', title: 'B' }
let context: ReturnType<typeof usePlayer>
let events: Record<string, (event?: unknown) => void>
let fake: ReturnType<typeof makePlayer>
let resolveSDK: (sdk: typeof YT) => void
let constructors: number
function makePlayer() {
  let id = ''
  return {
    loadVideoById: vi.fn((options: { videoId: string }) => { id = options.videoId }),
    cueVideoById: vi.fn((options: { videoId: string }) => { id = options.videoId }),
    playVideo: vi.fn(), pauseVideo: vi.fn(), seekTo: vi.fn(), setVolume: vi.fn(),
    mute: vi.fn(), unMute: vi.fn(), destroy: vi.fn(),
    getVideoUrl: () => `https://www.youtube.com/watch?v=${id}`, getCurrentTime: vi.fn(() => 12),
    getDuration: () => 100, getPlayerState: vi.fn(() => 1),
  }
}
function Engine() { const value = usePlayer(); useLayoutEffect(() => { context = value }); useYouTubePlayer(); return null }
function Harness() { return <PlayerProvider><Engine /><div id="yt-player" /></PlayerProvider> }
async function sdkReady() {
  await act(async () => {
    resolveSDK({ Player: function (_target: unknown, config: { events: typeof events }) {
      constructors++; events = config.events; return fake
    }, PlayerState: { PLAYING: 1, PAUSED: 2, BUFFERING: 3, ENDED: 0, UNSTARTED: -1 } } as unknown as typeof YT)
  })
  act(() => { events.onReady({ target: fake }) })
}
function event(status: number) { act(() => { events.onStateChange({ data: status, target: fake }) }) }
beforeEach(() => {
  vi.useFakeTimers(); constructors = 0; fake = makePlayer()
  vi.mocked(loadYouTubeSDK).mockImplementation(() => new Promise(resolve => { resolveSDK = resolve }))
  window.YT = { PlayerState: { PLAYING: 1 } } as unknown as typeof YT
})
afterEach(() => { cleanup(); vi.useRealTimers() })
describe('YouTube lifecycle and real commands', () => {
  it('does not reload, pause or seek the provider when the queue is reordered', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a, b]))
    await sdkReady()
    event(1)
    act(() => context.dispatch({ type: 'SET_CURRENT_TIME', payload: 42 }))
    const calls = { load: fake.loadVideoById.mock.calls.length, pause: fake.pauseVideo.mock.calls.length, seek: fake.seekTo.mock.calls.length }
    act(() => context.dispatch({ type: 'MOVE_QUEUED_TRACK', payload: { id: b.id, toIndex: 0 } }))
    expect(fake.loadVideoById).toHaveBeenCalledTimes(calls.load)
    expect(fake.pauseVideo).toHaveBeenCalledTimes(calls.pause)
    expect(fake.seekTo).toHaveBeenCalledTimes(calls.seek)
    expect(context.state.currentTime).toBe(42)
    expect(context.state.isPlaying).toBe(true)
    expect(context.state.queue[context.state.currentIndex]).toBe(a)
  })
  it('passes the restored second to the provider when the SDK becomes ready', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a, b], { trackId: b.id, seconds: 42 }))
    await sdkReady()
    expect(fake.loadVideoById).toHaveBeenCalledWith({ videoId: b.id, startSeconds: 42 })
    expect(context.state.isPlaying).toBe(false)
    event(1)
    expect(context.state.isPlaying).toBe(true)
  })
  it('loads a direct selection without assigning an unrelated wave', async () => {
    render(<Harness />)
    act(() => context.playTrack(a))
    await sdkReady()
    expect(fake.loadVideoById).toHaveBeenCalledWith({ videoId: a.id, startSeconds: 0 })
    expect(context.state.activeWave).toBeNull()
    event(1)
    expect(context.state.isPlaying).toBe(true)
  })

  it('loads the latest selection after both SDK and onReady, including Strict Mode', async () => {
    render(<StrictMode><Harness /></StrictMode>)
    act(() => context.playWave(WAVES[0], [a, b]))
    act(() => context.playTrack(b))
    expect(context.state.isPlaying).toBe(false)
    await sdkReady()
    expect(fake.loadVideoById).toHaveBeenLastCalledWith({ videoId: b.id, startSeconds: 0 })
    expect(constructors).toBe(1)
    expect(fake.loadVideoById).toHaveBeenCalledTimes(1)
    cleanup()
    expect(fake.destroy).toHaveBeenCalledTimes(1)
  })
  it('handles autoplay blocking and calls play inside the resume gesture', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a]))
    await sdkReady()
    act(() => events.onAutoplayBlocked())
    expect(context.state.autoplayBlocked).toBe(true)
    expect(context.state.isLoading).toBe(false)
    act(() => { const before = fake.playVideo.mock.calls.length; context.resume(); expect(fake.playVideo.mock.calls.length).toBe(before + 1) })
    expect(context.state.isPlaying).toBe(false)
    event(1)
    expect(context.state.isPlaying).toBe(true)
    expect(context.state.autoplayBlocked).toBe(false)
  })
  it('restarts the actual video on previous and repeat, while manual next ignores repeat one', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a, b]))
    await sdkReady(); event(1)
    act(() => vi.advanceTimersByTime(500))
    expect(context.state.currentTime).toBe(12)
    act(() => context.prevTrack())
    expect(fake.loadVideoById).toHaveBeenCalledTimes(2)
    event(2) // Provider pauses the previous playback while reloading the same ID.
    expect(context.state.playbackRequested).toBe(true)
    event(1)
    expect(context.state.isPlaying).toBe(true)
    act(() => { context.toggleRepeat(); context.toggleRepeat() })
    event(0)
    expect(fake.loadVideoById).toHaveBeenCalledTimes(3)
    expect(context.state.currentTrack?.id).toBe(a.id)
    act(() => context.nextTrack())
    expect(fake.loadVideoById).toHaveBeenLastCalledWith({ videoId: b.id, startSeconds: 0 })
  })
  it('keeps useful error state, never auto-skips and cleans timers/listeners on unmount', async () => {
    const view = render(<Harness />)
    act(() => context.playWave(WAVES[0], [a, b]))
    await sdkReady()
    act(() => events.onError({ data: 100 }))
    act(() => vi.advanceTimersByTime(20000))
    expect(context.state.playbackError).toContain('privado')
    expect(context.state.currentTrack?.id).toBe(a.id)
    expect(context.state.isPlaying).toBe(false)
    act(() => context.setVolume(30))
    expect(fake.setVolume).toHaveBeenLastCalledWith(30)
    expect(constructors).toBe(1)
    view.unmount()
    expect(fake.destroy).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('confirms a seek while paused without falsely marking playback as active', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a]))
    await sdkReady(); event(1); event(2)
    fake.getPlayerState.mockReturnValue(2)
    act(() => context.seekTo(60))
    expect(fake.seekTo).toHaveBeenCalledWith(60, true)
    fake.getCurrentTime.mockReturnValue(60)
    act(() => vi.advanceTimersByTime(500))
    expect(context.state.currentTime).toBe(60)
    expect(context.state.isPlaying).toBe(false)
  })
  it('bounds buffering after a successful start and stops reporting playback', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a]))
    await sdkReady(); event(1); event(3)
    expect(context.state.isPlaying).toBe(false)
    expect(context.state.isLoading).toBe(true)
    act(() => vi.advanceTimersByTime(15000))
    expect(context.state.playbackError).toContain('interrumpió')
    expect(context.state.isLoading).toBe(false)
  })
  it('exits stalled playback with a retryable message', async () => {
    render(<Harness />)
    act(() => context.playWave(WAVES[0], [a]))
    await sdkReady()
    act(() => vi.advanceTimersByTime(15000))
    expect(context.state.playbackError).toContain('no comenzó')
    expect(context.state.isLoading).toBe(false)
  })
})

it('restores a personal selection at its confirmed position through the YouTube SDK', async () => {
  render(<Harness />)
  act(() => context.playSelection([a, b], b.id, 42))
  await sdkReady()
  expect(fake.loadVideoById).toHaveBeenCalledWith({ videoId: b.id, startSeconds: 42 })
  expect(context.state.activeWave).toBeNull()
  expect(context.state.isPlaying).toBe(false)
  event(1)
  expect(context.state.isPlaying).toBe(true)
})
