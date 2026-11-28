import React, { useLayoutEffect } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { PlayerProvider, usePlayer } from '@/context/PlayerContext'
import { WaveQueueProvider, useWaveQueue } from '@/context/WaveQueueContext'
import { fetchWavePlaylist, fetchRelated } from '@/lib/api'
import { WAVES } from '@/lib/waves'
vi.mock('@/lib/api', () => ({ fetchWavePlaylist: vi.fn(), fetchRelated: vi.fn() }))
const track = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', duration: 100, thumbnail: '' }
let player: ReturnType<typeof usePlayer>
let queue: ReturnType<typeof useWaveQueue>
function Probe() {
  const p = usePlayer(); const q = useWaveQueue()
  useLayoutEffect(() => { player = p; queue = q })
  return null
}
function Harness() { return <PlayerProvider><WaveQueueProvider><Probe /></WaveQueueProvider></PlayerProvider> }
beforeEach(() => { vi.mocked(fetchWavePlaylist).mockReset(); vi.mocked(fetchRelated).mockReset().mockResolvedValue({ tracks: [], fromCache: false }) })
afterEach(cleanup)
it('keeps the final choice during A → B → A even when abandoned requests resolve late', async () => {
  const pending: Array<(result: Awaited<ReturnType<typeof fetchWavePlaylist>>) => void> = []
  vi.mocked(fetchWavePlaylist).mockImplementation(() => new Promise(resolve => pending.push(resolve)))
  render(<Harness />)
  act(() => { void queue.enterWave(WAVES[0].id) })
  act(() => { void queue.enterWave(WAVES[1].id) })
  act(() => { void queue.enterWave(WAVES[0].id) })
  const response = (n: number) => ({ wave: WAVES[n], tracks: [{ ...track, id: n === 0 ? 'aaaaaaaaaaa' : 'bbbbbbbbbbb' }], fromCache: false })
  await act(async () => { pending[2](response(0)) })
  await act(async () => { pending[1](response(1)); pending[0](response(1)) })
  expect(player.state.activeWave?.id).toBe(WAVES[0].id)
  expect(player.state.currentTrack?.id).toBe('aaaaaaaaaaa')
  expect(queue.loadingWaveId).toBeNull()
})
it('preserves a direct search selection against a pending wave response', async () => {
  let finish!: (result: Awaited<ReturnType<typeof fetchWavePlaylist>>) => void
  vi.mocked(fetchWavePlaylist).mockImplementation(() => new Promise(resolve => { finish = resolve }))
  render(<Harness />)
  act(() => { void queue.enterWave(WAVES[1].id) })
  act(() => player.playTrack(track, WAVES[0]))
  await act(async () => { finish({ wave: WAVES[1], tracks: [{ ...track, id: 'bbbbbbbbbbb' }], fromCache: false }) })
  expect(player.state.currentTrack).toEqual(track)
  expect(player.state.activeWave?.id).toBe(WAVES[0].id)
})
it('retries a failed initial wave and makes partial load visible', async () => {
  vi.mocked(fetchWavePlaylist).mockRejectedValueOnce(new Error('server needs configuration'))
  vi.mocked(fetchWavePlaylist).mockResolvedValueOnce({ wave: WAVES[0], tracks: [track], fromCache: false, partial: true })
  render(<Harness />)
  await act(async () => { await queue.enterWave(WAVES[0].id) })
  expect(queue.error).toContain('configuration')
  expect(queue.loadingWaveId).toBeNull()
  await act(async () => { await queue.enterWave(WAVES[0].id, true) })
  expect(player.state.currentTrack).toEqual(track)
  expect(queue.error).toBeNull()
  expect(queue.queueWarning).toContain('parte')
  expect(fetchWavePlaylist).toHaveBeenCalledTimes(2)
})
it('has one queue extension owner even with multiple consumers and retains the queue on failure', async () => {
  vi.mocked(fetchRelated).mockRejectedValue(new Error('recommendations unavailable'))
  render(<PlayerProvider><WaveQueueProvider><Probe /><Probe /></WaveQueueProvider></PlayerProvider>)
  await act(async () => player.playWave(WAVES[3], [track]))
  expect(fetchRelated).toHaveBeenCalledTimes(1)
  expect(player.state.queue).toEqual([track])
  expect(queue.queueWarning).toContain('unavailable')
})
