import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { DEFAULT_SESSION, sessionKey } from '../../lib/wave-sessions'
import { getWaveById } from '../../lib/waves'

const tracks = [
  { id: 'aaaaaaaaaaa', title: '[QA] Alpha', channel: '[QA] Artist', thumbnail: '', duration: 100 },
  { id: 'bbbbbbbbbbb', title: '[QA] Beta', channel: '[QA] Artist', thumbnail: '', duration: 90 },
]
test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.abort())
  await page.route('**/api/status', route => route.fulfill({ json: { catalogConfigured: false } }))
  await page.route('**/api/search?**', route => route.fulfill({ json: { tracks, fromCache: false } }))
  await page.route('**/api/wave?**', route => route.fulfill({ json: { wave: getWaveById('night-drive'), tracks, fromCache: false } }))
})
for (const activeWave of [false, true]) test('search plays a personal queue' + (activeWave ? ' after a wave' : ' from a fresh visit'), async ({ page }) => {
  if (activeWave) {
    await page.goto('/wave/night-drive')
    await page.getByRole('button', { name: 'Entrar en la wave', exact: true }).click()
    await expect(page.locator('.now-playing h2')).toHaveText('[QA] Alpha')
  }
  if (activeWave) await page.getByRole('link', { name: 'Explorar', exact: true }).click()
  else await page.goto('/explorar')
  await page.getByLabel('Buscar canciones y artistas', { exact: true }).fill('alpha')
  await expect(page.getByRole('button', { name: 'Reproducir [QA] Beta', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Añadir a favoritos [QA] Beta', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Quitar de favoritos [QA] Beta', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const scan = await new AxeBuilder({ page }).include('.explore-page').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Reproducir [QA] Beta', exact: true }).click()
  await expect(page).toHaveURL(/\/reproductor$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Beta')
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
  await page.getByRole('button', { name: 'Cola (2)', exact: true }).click()
  await expect(page.getByRole('dialog').locator('.queue-item').first()).toHaveAttribute('data-track-id', 'aaaaaaaaaaa')
})
test('global combobox supports arrows, escape and a selected result without inventing a wave', async ({ page }) => {
  await page.goto('/')
  const input = page.getByRole('combobox', { name: 'Buscar música', exact: true })
  await input.fill('alpha')
  await expect(page.getByRole('option')).toHaveCount(2)
  await input.press('ArrowDown')
  await expect(page.getByRole('option').first()).toHaveAttribute('aria-selected', 'true')
  await input.press('Escape')
  await expect(input).toBeFocused()
  await expect(input).toHaveValue('alpha')
  await expect(input).toHaveAttribute('aria-expanded', 'false')
  await input.press('ArrowDown')
  await input.press('ArrowDown')
  await expect(page.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')
  const scan = await new AxeBuilder({ page }).include('.global-search').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  await input.press('Enter')
  await expect(page).toHaveURL(/\/reproductor$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Beta')
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
})
test('finds local waves when search fails, then retries without a false empty state', async ({ page }) => {
  let requests = 0
  let release!: () => void
  const waiting = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/search?**', async route => {
    requests++
    if (requests === 1) await waiting
    return requests === 1 ? route.fulfill({ status: 503, json: { error: 'Búsqueda temporalmente no disponible.' } }) : route.fulfill({ json: { tracks: [], fromCache: false } })
  })
  await page.goto('/explorar')
  await page.getByLabel('Buscar canciones y artistas', { exact: true }).fill('jazz')
  await expect(page.locator('.explore-wave-results')).toContainText('Jazz Cafe')
  await expect(page.getByText('Buscando videos…', { exact: true })).toBeVisible()
  release()
  await expect(page.locator('.explore-results').getByRole('alert')).toHaveText('Búsqueda temporalmente no disponible.')
  await expect(page.getByText('No encontramos videos', { exact: false })).toHaveCount(0)
  await page.getByRole('button', { name: 'Reintentar búsqueda', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No encontramos videos para «jazz».', exact: true })).toBeVisible()
  await expect(page.locator('.explore-wave-results a').first()).toBeVisible()
})
test('exports a portable collection, previews copies and preserves existing data on invalid imports', async ({ page }) => {
  await page.addInitScript(({ tracks }) => {
    if (!localStorage.getItem('wavefm:collections:v1')) localStorage.setItem('wavefm:collections:v1', JSON.stringify([{ id: 'qa-collection', name: 'Mi viaje', artworkId: 'jazz-cafe', tracks: [...tracks].reverse(), archived: false, updatedAt: 1 }]))
  }, { tracks })
  await page.goto('/biblioteca')
  await page.getByRole('button', { name: 'Colecciones', exact: true }).click()
  await page.getByText('Copia de seguridad y traslado', { exact: true }).click()
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar colecciones', exact: true }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toBe('wave-fm-colecciones.json')
  const stream = await download.createReadStream()
  const chunks = []
  for await (const chunk of stream!) chunks.push(chunk)
  const backup = Buffer.concat(chunks).toString('utf8')
  expect(JSON.parse(backup).collections[0].tracks[0].id).toBe('bbbbbbbbbbb')
  const upload = page.getByLabel('Archivo de copia de colecciones', { exact: true })
  await upload.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{"version":99}') })
  await expect(page.locator('.collection-backup').getByRole('alert')).toContainText('no es compatible')
  await expect(page.locator('.collection-card')).toHaveCount(1)
  await upload.setInputFiles({ name: 'copy.json', mimeType: 'application/json', buffer: Buffer.from(backup) })
  await expect(page.getByRole('heading', { name: 'Revisa tu copia', exact: true })).toBeVisible()
  await expect(page.locator('.collection-card')).toHaveCount(1)
  const scan = await new AxeBuilder({ page }).include('.collection-backup').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  await page.getByRole('button', { name: 'Importar 1 colección', exact: true }).click()
  await expect(page.locator('.collection-card')).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Importar copia', exact: true })).toBeFocused()
  await page.reload()
  await page.getByRole('button', { name: 'Colecciones', exact: true }).click()
  await expect(page.locator('.collection-card')).toHaveCount(2)
  await page.locator('.collection-card').filter({ hasText: 'Mi viaje (copia)' }).click()
  await expect(page.locator('.collection-track-list > li').first()).toHaveAttribute('data-track-id', 'bbbbbbbbbbb')
})
test('explains local recommendations and reacts when a saved wave is removed', async ({ page }) => {
  await page.addInitScript(({ id, options }) => {
    localStorage.setItem('wavefm:saved-waves:v1', JSON.stringify([{ id, waveId: 'chill-wave', name: 'Mi nombre privado', options, updatedAt: 1, deleted: false }]))
  }, { id: sessionKey('chill-wave', DEFAULT_SESSION), options: DEFAULT_SESSION })
  await page.goto('/')
  const section = page.locator('.recommended-waves')
  await expect(section).toContainText('Para el mismo momento que Chill Wave')
  await expect(section).not.toContainText('Mi nombre privado')
  await expect(section.locator('a[href="/wave/chill-wave"]')).toHaveCount(0)
  await section.getByText('¿Cómo se eligen?', { exact: true }).click()
  await expect(section).toContainText('no envía tus favoritos')
  const scan = await new AxeBuilder({ page }).include('.recommended-waves').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.evaluate(() => {
    localStorage.setItem('wavefm:saved-waves:v1', '[]')
    window.dispatchEvent(new StorageEvent('storage', { key: 'wavefm:saved-waves:v1' }))
  })
  await expect(section).toHaveCount(0)
})
