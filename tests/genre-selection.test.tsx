import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { apiGet } from '@/lib/api'
import { useGenreSelection } from '@/hooks/useGenreSelection'
vi.mock('@/lib/api', () => ({ apiGet: vi.fn() }))
const track = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', thumbnail: '', duration: 100 }
afterEach(() => { cleanup(); vi.mocked(apiGet).mockReset() })
it('cancels old selections and ignores a late response after switching genre', async () => {
  let finishOld!: (value: { tracks: typeof track[] }) => void
  vi.mocked(apiGet).mockImplementationOnce(() => new Promise(resolve => { finishOld = resolve })).mockResolvedValueOnce({ tracks: [], partial: false })
  const { result, rerender } = renderHook(({ genre }) => useGenreSelection(genre), { initialProps: { genre: 'global' } })
  const signal = vi.mocked(apiGet).mock.calls[0][1]!
  rerender({ genre: 'rock' })
  expect(signal.aborted).toBe(true)
  await waitFor(() => expect(result.current.status).toBe('success'))
  await act(async () => { finishOld({ tracks: [track] }) })
  expect(result.current.tracks).toEqual([])
})
it('hides results immediately on a new genre and retries a provider error', async () => {
  vi.mocked(apiGet).mockResolvedValueOnce({ tracks: [track] }).mockRejectedValueOnce(new Error('No disponible')).mockResolvedValueOnce({ tracks: [track], partial: true })
  const { result, rerender } = renderHook(({ genre }) => useGenreSelection(genre), { initialProps: { genre: 'global' } })
  await waitFor(() => expect(result.current.tracks).toEqual([track]))
  rerender({ genre: 'rock' })
  expect(result.current).toMatchObject({ status: 'loading', tracks: [] })
  await waitFor(() => expect(result.current.error).toBe('No disponible'))
  act(() => result.current.retry())
  await waitFor(() => expect(result.current).toMatchObject({ status: 'success', tracks: [track], partial: true }))
})
