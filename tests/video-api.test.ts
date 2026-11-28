// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { resolveYouTubeVideo } from '@/lib/youtube-oembed'
import { GET as video } from '@/app/api/video/route'
import { GET as status } from '@/app/api/status/route'
const fetchMock = vi.fn()
beforeEach(() => { vi.stubGlobal('fetch', fetchMock); vi.stubEnv('YOUTUBE_API_KEY', ''); fetchMock.mockReset() })
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs() })
it('resolves real metadata without requiring the Data API key and never renders returned HTML', async () => {
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ type: 'video', title: 'Demo video', author_name: 'Demo channel', html: '<script>untrusted</script>', thumbnail_url: 'https://untrusted.test/image' })))
  const response = await video(new NextRequest('http://localhost/api/video?url=https%3A%2F%2Fyoutu.be%2FM7lc1UVf-VE'))
  expect(response.status).toBe(200)
  const data = await response.json()
  expect(data.track).toEqual({ id: 'M7lc1UVf-VE', title: 'Demo video', channel: 'Demo channel', duration: 0, thumbnail: 'https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg' })
  expect(JSON.stringify(data)).not.toContain('untrusted')
  const target = new URL(fetchMock.mock.calls[0][0])
  expect(target.origin).toBe('https://www.youtube.com')
  expect(target.pathname).toBe('/oembed')
  expect(target.searchParams.get('url')).toBe('https://www.youtube.com/watch?v=M7lc1UVf-VE')
  expect(fetchMock.mock.calls[0][1].redirect).toBe('error')
})
it('rejects arbitrary addresses before any upstream request', async () => {
  const response = await video(new NextRequest('http://localhost/api/video?url=http%3A%2F%2F127.0.0.1%2Fsecret'))
  expect(response.status).toBe(400)
  expect(fetchMock).not.toHaveBeenCalled()
})
it('preserves unavailability, timeout and malformed metadata as recoverable errors', async () => {
  fetchMock.mockResolvedValueOnce(new Response('{}', { status: 403 }))
  await expect(resolveYouTubeVideo('aaaaaaaaaaa')).rejects.toMatchObject({ code: 'VIDEO_UNAVAILABLE', status: 404 })
  fetchMock.mockRejectedValueOnce(new DOMException('provider secret details', 'TimeoutError'))
  await expect(resolveYouTubeVideo('bbbbbbbbbbb')).rejects.toMatchObject({ code: 'VIDEO_LOOKUP_TIMEOUT', status: 504 })
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ type: 'video', title: null })))
  await expect(resolveYouTubeVideo('ccccccccccc')).rejects.toMatchObject({ code: 'VIDEO_LOOKUP_FAILED', status: 502 })
})
it('exposes only configuration availability, without credentials or a false health claim', async () => {
  vi.stubEnv('YOUTUBE_API_KEY', 'a-private-value')
  const response = await status()
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({ catalogConfigured: true })
  vi.stubEnv('YOUTUBE_API_KEY', '')
  expect(await (await status()).json()).toEqual({ catalogConfigured: false })
})
