// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/wave/route'
import { DEFAULT_SESSION, EDITORIAL_WAVES } from '@/lib/wave-sessions'
import { loadEditorialPlaylist } from '@/lib/editorial-catalog'
// Cache behavior has its own concurrency tests. Here every provider result is fresh.
vi.mock('@/lib/cache', () => ({ CACHE_TTL: { wave: 1800 }, cache: { remember: async (_key: string, _ttl: number, load: () => Promise<unknown>) => ({ data: await load(), fromCache: false }) } }))
const fetchMock = vi.fn()
beforeEach(() => { vi.stubGlobal('fetch', fetchMock); vi.stubEnv('YOUTUBE_API_KEY', ''); fetchMock.mockReset() })
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })
function success() { return new Response(JSON.stringify({ type: 'video', title: 'Provider title', author_name: 'Provider channel' })) }
it.each(EDITORIAL_WAVES.map(wave => [wave.id]))('loads %s with genuine provider metadata without a search credential', async id => {
  fetchMock.mockImplementation(() => Promise.resolve(success()))
  const response = await GET(new NextRequest(`http://localhost/api/wave?id=${id}`))
  expect(response.status).toBe(200)
  const data = await response.json()
  expect(data.source).toBe('editorial')
  expect(data.tracks).toHaveLength(6)
  expect(data.tracks.every((track: { title: string }) => track.title === 'Provider title')).toBe(true)
  expect(fetchMock.mock.calls.every(([url]) => new URL(url).origin === 'https://www.youtube.com')).toBe(true)
})
it('resolves only eligible videos, in the selected order', async () => {
  fetchMock.mockImplementation(() => Promise.resolve(success()))
  const response = await GET(new NextRequest('http://localhost/api/wave?id=good-vibes&vocals=instrumental&entry=2'))
  const data = await response.json()
  expect(data.tracks.map((track: { id: string }) => track.id)).toEqual(['n4tK7LYFxI0', 'p7nIEJ1vpFM', 'TW9d8vYrVFQ', 'x_OwcYTNbHs'])
  expect(fetchMock).toHaveBeenCalledTimes(4)
})
it('keeps partial failures visible and never fabricates an all-failed selection', async () => {
  let call = 0
  fetchMock.mockImplementation(() => Promise.resolve(call++ === 1 ? new Response('{}', { status: 403 }) : success()))
  const partial = await loadEditorialPlaylist(EDITORIAL_WAVES[0], DEFAULT_SESSION)
  expect(partial.partial).toBe(true)
  expect(partial.tracks).toHaveLength(5)
  fetchMock.mockImplementation(() => Promise.resolve(new Response('{}', { status: 403 })))
  const response = await GET(new NextRequest('http://localhost/api/wave?id=night-drive'))
  expect(response.status).toBe(404)
  expect((await response.json()).code).toBe('VIDEO_UNAVAILABLE')
})
