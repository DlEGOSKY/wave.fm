// Run against the actual origin after a deployment. No fixtures, credentials or browser state.
const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:3005')
if (origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash ||
    (origin.protocol !== 'https:' && !(origin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(origin.hostname)))) {
  throw new Error('Use an HTTPS origin, or localhost for a local preview.')
}
const failures = []
async function request(path) {
  const response = await fetch(new URL(path, origin), { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response
}
async function check(name, run) {
  try { console.log(`OK ${name}: ${await run()}`) }
  catch (error) { failures.push(name); console.error(`FAIL ${name}: ${error instanceof Error ? error.message : 'Unavailable'}`) }
}
await check('home', async () => {
  const html = await (await request('/')).text()
  if (!html.includes('Un momento. Una wave.') || !html.includes('home-listening') || !html.includes('data-artwork="focus-deep"')) throw new Error('The redesigned listening home is not being served.')
  return 'listening home and original wave artwork are served'
})
await check('library', async () => {
  const html = await (await request('/biblioteca')).text()
  if (!html.includes('Tus waves')) throw new Error('The wave library is missing.')
  return 'saved-wave library is served'
})
await check('configuration', async () => {
  const status = await (await request('/api/status')).json()
  if (typeof status.catalogConfigured !== 'boolean') throw new Error('Unexpected status contract.')
  return status.catalogConfigured ? 'general search configured; provider health still requires a search' : 'general search is not configured; editorial selections remain available'
})
for (const id of ['night-drive', 'focus-deep', 'chill-wave', 'jazz-cafe', 'good-vibes', 'gym-mode']) {
  await check(id, async () => {
    const data = await (await request(`/api/wave?id=${id}`)).json()
    if (data.source !== 'editorial' || data.wave?.id !== id || data.partial || data.tracks?.length !== 3 ||
        !data.tracks.every(track => /^[\w-]{11}$/.test(track.id) && typeof track.title === 'string' && track.title.trim() && typeof track.channel === 'string' && track.channel.trim() && !track.title.startsWith('[QA]'))) {
      throw new Error('Expected three complete editorial videos resolved by the production provider.')
    }
    return `${data.tracks.length} real video records; playback must be checked in the visible player`
  })
}
if (failures.length) { console.error(`${failures.length} deployment checks failed.`); process.exitCode = 1 }
else console.log('All deployment HTTP checks passed. This does not certify audible playback or mobile devices.')
