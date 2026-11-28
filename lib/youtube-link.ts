const VIDEO_ID = /^[a-zA-Z0-9_-]{11}$/
const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be', 'www.youtube-nocookie.com', 'youtube-nocookie.com'])
export function parseYouTubeLink(input: string): string | null {
  if (input.length > 2048) return null
  try {
    const url = new URL(input.trim())
    if (url.protocol !== 'https:' || url.username || url.password || url.port || !HOSTS.has(url.hostname)) return null
    const parts = url.pathname.split('/').filter(Boolean)
    let id: string | null = null
    if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') id = parts.length === 1 ? parts[0] : null
    else if (url.pathname === '/watch') id = url.searchParams.get('v')
    else if (parts.length === 2 && ['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1]
    return id && VIDEO_ID.test(id) ? id : null
  } catch { return null }
}
export function youtubeWatchUrl(id: string) { return `https://www.youtube.com/watch?v=${id}` }
