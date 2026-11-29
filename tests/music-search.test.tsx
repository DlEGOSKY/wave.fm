import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fetchSearch } from '@/lib/api'
import { useMusicSearch } from '@/hooks/useMusicSearch'
vi.mock('@/lib/api', () => ({ fetchSearch: vi.fn() }))
const track = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', thumbnail: '', duration: 100 }
beforeEach(() => { vi.useFakeTimers(); vi.mocked(fetchSearch).mockReset() })
afterEach(() => { cleanup(); vi.useRealTimers() })
it('reports loading during debounce and only requests the latest query', async () => {
  vi.mocked(fetchSearch).mockResolvedValue({ tracks: [track], fromCache: false })
  const { result, rerender } = renderHook(({ query }) => useMusicSearch(query), { initialProps: { query: 'al' } })
  expect(result.current.status).toBe('loading')
  await act(async () => { await vi.advanceTimersByTimeAsync(200) })
  rerender({ query: 'alpha' })
  await act(async () => { await vi.advanceTimersByTimeAsync(399) })
  expect(fetchSearch).not.toHaveBeenCalled()
  await act(async () => { await vi.advanceTimersByTimeAsync(1) })
  expect(fetchSearch).toHaveBeenCalledTimes(1)
  expect(fetchSearch).toHaveBeenCalledWith('alpha', 12, expect.any(AbortSignal))
  expect(result.current.tracks).toEqual([track])
})
it('hides old results immediately and ignores late aborted responses', async () => {
  let resolveOld!: (value: { tracks: typeof track[]; fromCache: boolean }) => void
  vi.mocked(fetchSearch).mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve })).mockResolvedValue({ tracks: [], fromCache: false })
  const { result, rerender } = renderHook(({ query }) => useMusicSearch(query), { initialProps: { query: 'old' } })
  await act(async () => { await vi.advanceTimersByTimeAsync(400) })
  const signal = vi.mocked(fetchSearch).mock.calls[0][2]!
  rerender({ query: 'new' })
  expect(signal.aborted).toBe(true)
  await act(async () => { resolveOld({ tracks: [track], fromCache: false }) })
  expect(result.current).toMatchObject({ status: 'loading', tracks: [] })
  await act(async () => { await vi.advanceTimersByTimeAsync(400) })
  expect(result.current).toMatchObject({ status: 'success', tracks: [] })
  rerender({ query: '' })
  expect(result.current.status).toBe('idle')
})
it('allows retry after a request error without reusing stale results', async () => {
  vi.mocked(fetchSearch).mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValueOnce({ tracks: [track], fromCache: false })
  const { result } = renderHook(() => useMusicSearch('alpha'))
  await act(async () => { await vi.advanceTimersByTimeAsync(400) })
  expect(result.current.error).toBe('Sin conexión')
  act(() => result.current.retry())
  expect(result.current).toMatchObject({ status: 'loading', tracks: [] })
  await act(async () => { await vi.advanceTimersByTimeAsync(400) })
  expect(result.current.tracks).toEqual([track])
})
