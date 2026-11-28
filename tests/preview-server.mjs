// Opt-in QA proxy. Never imported by the app or used as a production fallback.
import http from 'node:http'
const wave = { id: 'night-drive', name: 'Night Drive', tagline: 'Late night, empty roads.',
  query: ['qa fixture'], energy: 2, mood: 'nocturno',
  color: { primary: '#7C3AED', secondary: '#C4B5FD', bg: '#0D0A1A', text: '#E8E0FF' },
  gradient: 'linear-gradient(135deg, #1A0A2E 0%, #0D0A1A 100%)' }
const tracks = [
  { id: 'M7lc1UVf-VE', title: '[QA] YouTube IFrame API demonstration', channel: 'Catálogo de pruebas · Google Developers', thumbnail: 'https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg', duration: 205 },
  { id: 'jNQXAC9IVRw', title: '[QA] Me at the zoo', channel: 'Catálogo de pruebas · jawed', thumbnail: 'https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg', duration: 19 },
]
http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://127.0.0.1:3006')
  const fixture = path.pathname === '/api/wave' ? { wave: { ...wave, id: path.searchParams.get('id') ?? wave.id }, tracks, fromCache: false }
    : ['/api/search', '/api/charts'].includes(path.pathname) ? { tracks, fromCache: false }
    : path.pathname === '/api/related' ? { tracks: [], fromCache: false } : null
  if (fixture) { res.writeHead(200, { 'content-type': 'application/json', 'x-wavefm-qa': 'fixture-catalog' }); res.end(JSON.stringify(fixture)); return }
  try {
    const forward = new Headers()
    for (const key of ['rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-url', 'accept']) {
      if (typeof req.headers[key] === 'string') forward.set(key, req.headers[key])
    }
    const upstream = await fetch(`http://127.0.0.1:3005${req.url}`, { redirect: 'manual', headers: forward })
    const headers = Object.fromEntries(upstream.headers)
    delete headers['content-encoding']; delete headers['content-length']; delete headers['transfer-encoding']
    res.writeHead(upstream.status, headers)
    res.end(Buffer.from(await upstream.arrayBuffer()))
  } catch { res.writeHead(502); res.end('Start the production preview on port 3005 first.') }
}).listen(3006, '127.0.0.1', () => console.log('QA ONLY: http://127.0.0.1:3006 — fixture catalog, real YouTube iframe. No production API validation.'))
