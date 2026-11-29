import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import tokens from '../../design/tokens.json'
import { getWaveById } from '../../lib/waves'

const tracks = [
  { id: 'aaaaaaaaaaa', title: '[QA] Alpha', channel: '[QA] Canal', thumbnail: '', duration: 100 },
  { id: 'bbbbbbbbbbb', title: '[QA] Beta', channel: '[QA] Canal', thumbnail: '', duration: 90 },
]
test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.abort())
  await page.route('**/api/status', route => route.fulfill({ json: { catalogConfigured: false } }))
  await page.route('**/api/charts?**', route => route.fulfill({ json: { tracks, partial: false, ranking: false } }))
  await page.route('**/api/wave?**', route => route.fulfill({ json: { wave: getWaveById('night-drive'), tracks, fromCache: false } }))
  await page.route('**/api/lyrics?**', route => route.fulfill({ json: { found: false, lyrics: null } }))
})
test('keeps the reviewed Figma palette, typography and touch targets on secondary pages', async ({ page }) => {
  for (const path of ['/charts', '/perfil', '/explorar', '/biblioteca']) {
    await page.goto(path)
    const values = await page.evaluate(() => {
      const styles = getComputedStyle(document.documentElement)
      return {
        colors: Object.fromEntries(['bg', 'surface', 'accent', 'text', 'border', 'muted'].map(name => [name, styles.getPropertyValue('--ui-' + name).trim().toUpperCase()])),
        font: getComputedStyle(document.body).fontFamily,
        smallButtons: Array.from(document.querySelectorAll('button')).filter(button => { const rect = button.getBoundingClientRect(); return rect.width > 0 && rect.height > 0 && (rect.width < 43.5 || rect.height < 43.5) }).map(button => button.getAttribute('aria-label') || button.textContent),
      }
    })
    expect(values.colors).toEqual(tokens.colors)
    expect(values.font).toContain('Segoe UI')
    expect(values.smallButtons).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})
test('plays genre results as a personal queue after an active wave and recovers provider errors', async ({ page }) => {
  let retryCount = 0
  await page.route('**/api/charts?genre=electronic', route => {
    retryCount++
    return retryCount === 1 ? route.fulfill({ status: 503, json: { error: 'Selección temporalmente no disponible.' } }) : route.fulfill({ json: { tracks, partial: true, ranking: false } })
  })
  await page.goto('/wave/night-drive')
  await page.getByRole('button', { name: 'Entrar en la wave', exact: true }).click()
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Alpha')
  await page.getByRole('link', { name: 'Géneros', exact: true }).click()
  await page.getByRole('button', { name: 'Electrónica', exact: true }).click()
  await expect(page.locator('.genres-page').getByRole('alert')).toHaveText('Selección temporalmente no disponible.')
  await expect(page.locator('.music-track-list > li')).toHaveCount(0)
  await page.getByRole('button', { name: 'Reintentar selección', exact: true }).click()
  await expect(page.locator('.genre-notice')).toContainText('Parte de la búsqueda no respondió')
  await page.getByRole('button', { name: 'Añadir a favoritos [QA] Beta', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Quitar de favoritos [QA] Beta', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const scan = await new AxeBuilder({ page }).include('.genres-page').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  await page.getByRole('button', { name: 'Reproducir [QA] Beta', exact: true }).click()
  await expect(page).toHaveURL(/\/reproductor$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Beta')
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
  await expect(page.getByRole('button', { name: 'Cola (2)', exact: true })).toBeVisible()
  const play = page.locator('.wave-player').getByRole('button', { name: 'Reproducir', exact: true })
  expect(await play.evaluate(button => ({ color: getComputedStyle(button).color, bg: getComputedStyle(button).backgroundColor }))).toEqual({ color: 'rgb(24, 33, 23)', bg: 'rgb(214, 233, 174)' })
})
test('explains empty genre results without a blank list', async ({ page }) => {
  await page.route('**/api/charts?**', route => route.fulfill({ json: { tracks: [], partial: false } }))
  await page.goto('/charts')
  await expect(page.getByRole('heading', { name: 'Esta búsqueda no devolvió videos.', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reintentar selección', exact: true })).toBeEnabled()
})
test('reports only recorded wave time, offers accessible hourly data and plays recent favorites', async ({ page }) => {
  await page.addInitScript(({ tracks }) => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 2); yesterday.setHours(15, 0, 0, 0)
    const another = new Date(yesterday); another.setDate(another.getDate() - 1)
    localStorage.setItem('wavefm:mood-history', JSON.stringify([
      { waveId: 'night-drive', timestamp: yesterday.getTime(), duration: 120, tracksPlayed: 1 },
      { waveId: 'focus-deep', timestamp: another.getTime(), duration: 600, tracksPlayed: 2 },
    ]))
    localStorage.setItem('wavefm:favoritos', JSON.stringify(tracks))
  }, { tracks })
  await page.goto('/perfil')
  await expect(page.locator('.listening-metrics')).toContainText('12 min')
  await expect(page.locator('.listening-metrics > div').nth(1).getByRole('definition')).toContainText('2')
  await expect(page.locator('.listening-highlight h2')).toHaveText('Focus Deep')
  await expect(page.locator('.listening-page')).not.toContainText('Racha')
  await page.getByText('Qué cuentan estas cifras', { exact: true }).click()
  await expect(page.locator('.listening-data-note')).toContainText('su tiempo todavía no se incluye')
  await page.getByText('Ver los datos por hora', { exact: true }).click()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByRole('row')).toHaveCount(25)
  const scan = await new AxeBuilder({ page }).include('.listening-page').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Reproducir [QA] Beta', exact: true }).click()
  await expect(page).toHaveURL(/\/reproductor$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Beta')
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
})
test('gives new listeners a useful empty state and keeps wave settings on the shared palette', async ({ page }) => {
  await page.goto('/perfil')
  await expect(page.getByRole('heading', { name: 'Tu próximo recorrido empieza aquí.', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Elegir una wave', exact: true })).toBeVisible()
  await page.goto('/wave/night-drive')
  const scan = await new AxeBuilder({ page }).include('.wave-studio').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  const button = page.getByRole('button', { name: 'Entrar en la wave', exact: true })
  expect(await button.evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(214, 233, 174)')
})
