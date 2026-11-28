// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { searchVideos, buildWavePlaylist } from '@/lib/youtube'
import { GET as search } from '@/app/api/search/route'
import { GET as wave } from '@/app/api/wave/route'
import { GET as lyrics } from '@/app/api/lyrics/route'
import { MemoryCache } from '@/lib/cache'
import { WAVES } from '@/lib/waves'
const fetchMock = vi.fn()
const request = (path: string) => new NextRequest(`http://localhost${path}`)
beforeEach(() => { vi.stubGlobal('fetch', fetchMock); fetchMock.mockReset(); vi.stubEnv('YOUTUBE_API_KEY', 'unit-test-secret') })
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })
describe('provider failure boundaries', () => {
  it('preserves total provider failure through parallel wave searches', async () => {
    vi.stubEnv('YOUTUBE_API_KEY', '')
    await expect(buildWavePlaylist(['one', 'two'])).rejects.toMatchObject({ code: 'NOT_CONFIGURED', status: 503 })
    const result = await wave(request(`/api/wave?id=${WAVES[3].id}`))
    expect(result.status).toBe(503)
    expect((await result.json()).code).toBe('NOT_CONFIGURED')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it.each([['quotaExceeded', 429, 'QUOTA_EXCEEDED'], ['accessNotConfigured', 503, 'PROVIDER_CONFIGURATION'], ['keyInvalid', 503, 'PROVIDER_CONFIGURATION']])('classifies %s without confusing every 403 with quota', async (reason, status, code) => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: { errors: [{ reason }] } }), { status: 403 }))
    await expect(searchVideos('music')).rejects.toMatchObject({ status, code })
  })
  it('redacts fetch errors and distinguishes timeouts', async () => {
    fetchMock.mockRejectedValueOnce(new Error('https://example.test/?key=unit-test-secret'))
    await expect(searchVideos('music')).rejects.toMatchObject({ code: 'PROVIDER_NETWORK' })
    fetchMock.mockRejectedValueOnce(new DOMException('secret-url', 'TimeoutError'))
    const response = await search(request('/api/search?q=timeout'))
    expect(response.status).toBe(504)
    expect(JSON.stringify(await response.json())).not.toMatch(/unit-test-secret|secret-url/)
  })
  it.each(['NaN', '-1', '0', '1.5', '21', '1abc'])('rejects invalid max=%s before calling a provider', async max => {
    const response = await search(request(`/api/search?q=music&max=${max}`))
    expect(response.status).toBe(400)
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('normalizes successful search and uses current supported query parameters', async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ id: { videoId: 'aaaaaaaaaaa' } }] })))
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ id: 'aaaaaaaaaaa', snippet: { title: 'Song', channelTitle: 'Artist', thumbnails: { default: { url: 'https://i.ytimg.com/test.jpg' } } }, contentDetails: { duration: 'PT3M22S' } }] })))
    const tracks = await searchVideos('unique-success', 1)
    expect(tracks[0].duration).toBe(202)
    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.searchParams.get('videoEmbeddable')).toBe('true')
    expect(url.searchParams.has('relatedToVideoId')).toBe(false)
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal)
  })
})
describe('lyrics contract', () => {
  it('serves the canonical endpoint', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ plainLyrics: 'fixture lyrics' })))
    const response = await lyrics(request('/api/lyrics?artist=test&title=success'))
    expect(response.status).toBe(200)
    expect((await response.json()).lyrics).toBe('fixture lyrics')
  })
  it('distinguishes not found from an unavailable provider', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(new Response('{}', { status: 404 })))
    expect((await lyrics(request('/api/lyrics?artist=test&title=missing'))).status).toBe(404)
    fetchMock.mockRejectedValue(new Error('offline'))
    expect((await lyrics(request('/api/lyrics?artist=test&title=offline'))).status).toBe(503)
  })
})
describe('bounded single-flight cache', () => {
  it('shares concurrent work, evicts old entries and never caches failures or empty results', async () => {
    const cache = new MemoryCache(2)
    let finish!: (value: number[]) => void
    const load = vi.fn(() => new Promise<number[]>(resolve => { finish = resolve }))
    const first = cache.remember('same', 10, load)
    const second = cache.remember('same', 10, load)
    finish([1])
    expect((await first).data).toEqual([1]); await second
    expect(load).toHaveBeenCalledOnce()
    cache.set('two', 2, 10); cache.set('three', 3, 10)
    expect(cache.get('same')).toBeNull()
    const empty = vi.fn(async () => [])
    await cache.remember('empty', 10, empty, data => data.length > 0)
    await cache.remember('empty', 10, empty, data => data.length > 0)
    expect(empty).toHaveBeenCalledTimes(2)
    const failed = vi.fn(async () => { throw new Error('offline') })
    await expect(cache.remember('fail', 10, failed)).rejects.toThrow('offline')
    await expect(cache.remember('fail', 10, failed)).rejects.toThrow('offline')
    expect(failed).toHaveBeenCalledTimes(2)
  })
})
