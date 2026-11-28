import { afterEach, beforeEach, expect, it, vi } from 'vitest'
beforeEach(() => { vi.resetModules(); vi.useFakeTimers(); document.head.innerHTML = ''; window.YT = undefined as unknown as typeof YT; window.onYouTubeIframeAPIReady = undefined })
afterEach(() => vi.useRealTimers())
it('shares a single script, restores the prior callback and resolves all consumers', async () => {
  const previous = vi.fn(); window.onYouTubeIframeAPIReady = previous
  const { loadYouTubeSDK } = await import('@/lib/youtube-sdk')
  const first = loadYouTubeSDK(); const second = loadYouTubeSDK()
  expect(first).toBe(second)
  expect(document.querySelectorAll('script')).toHaveLength(1)
  window.YT = { Player: vi.fn() } as unknown as typeof YT
  window.onYouTubeIframeAPIReady!()
  await expect(first).resolves.toBe(window.YT)
  expect(window.onYouTubeIframeAPIReady).toBe(previous)
  expect(previous).toHaveBeenCalledOnce()
  expect(vi.getTimerCount()).toBe(0)
})
it('times out, removes failed scripts and supports retry', async () => {
  const { loadYouTubeSDK } = await import('@/lib/youtube-sdk')
  const failed = loadYouTubeSDK()
  const assertion = expect(failed).rejects.toThrow('conectar')
  await vi.advanceTimersByTimeAsync(15000); await assertion
  expect(document.querySelectorAll('script')).toHaveLength(0)
  const retried = loadYouTubeSDK()
  expect(retried).not.toBe(failed)
  window.YT = { Player: vi.fn() } as unknown as typeof YT
  window.onYouTubeIframeAPIReady!()
  await expect(retried).resolves.toBe(window.YT)
})
