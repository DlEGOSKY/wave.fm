// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { parseYouTubeLink } from '@/lib/youtube-link'
const id = 'M7lc1UVf-VE'
describe('YouTube video URL parsing', () => {
  it.each([`https://www.youtube.com/watch?v=${id}&list=ignored`, `https://youtu.be/${id}?si=tracking`, `https://m.youtube.com/watch?v=${id}`, `https://music.youtube.com/watch?v=${id}`, `https://www.youtube.com/shorts/${id}`, `https://www.youtube-nocookie.com/embed/${id}`, `https://www.youtube.com/live/${id}`])('extracts only the video ID from %s', url => {
    expect(parseYouTubeLink(url)).toBe(id)
  })
  it.each(['', id, 'https://youtube.com/playlist?list=abc', 'https://youtube.com/@artist', 'http://youtube.com/watch?v=M7lc1UVf-VE', 'https://youtube.com.evil.test/watch?v=M7lc1UVf-VE', 'https://youtube.com@evil.test/watch?v=M7lc1UVf-VE', 'https://user:pass@youtube.com/watch?v=M7lc1UVf-VE', 'https://youtube.com:444/watch?v=M7lc1UVf-VE', 'https://127.0.0.1/watch?v=M7lc1UVf-VE', 'javascript:alert(1)', 'https://youtube.com/watch?v=short', 'https://youtu.be/M7lc1UVf-VE/extra'])('rejects unsupported or misleading URLs: %s', url => {
    expect(parseYouTubeLink(url)).toBeNull()
  })
})
