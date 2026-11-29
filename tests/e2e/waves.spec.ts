import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { DEFAULT_SESSION, EDITORIAL_WAVES } from '../../lib/wave-sessions'
import { getWaveById } from '../../lib/waves'
// Deterministic UI tests. These fixtures do not verify YouTube metadata or media playback.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/status', route => route.fulfill({ json: { catalogConfigured: false } }))
  await page.route('https://www.youtube.com/iframe_api', route => route.abort())
  await page.route('**/api/wave?**', route => {
    const url = new URL(route.request().url())
    const wave = getWaveById(url.searchParams.get('id')!)!
    return route.fulfill({ json: { wave, tracks: [{ id: 'aaaaaaaaaaa', title: '[QA] Session fixture', channel: '[QA] Test channel', thumbnail: '', duration: 100 }, { id: 'bbbbbbbbbbb', title: '[QA] Second video', channel: '[QA] Test channel', thumbnail: '', duration: 90 }, { id: 'ccccccccccc', title: '[QA] Third video', channel: '[QA] Test channel', thumbnail: '', duration: 80 }], fromCache: false, partial: false, source: 'editorial' } })
  })
})
test('offers six waves, filters by moment and has no horizontal overflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.featured-card')).toHaveCount(6)
  await page.getByRole('button', { name: 'Concentración', exact: true }).click()
  await expect(page.locator('.featured-card')).toHaveCount(1)
  await expect(page.locator('.featured-card')).toContainText('Focus Deep')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  const results = await new AxeBuilder({ page }).include('.featured-waves').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations).toEqual([])
})

test('starts listening from the first screen and keeps queue edits accessible', async ({ page }) => {
  await page.goto('/')
  const start = page.getByRole('button', { name: 'Escuchar Night Drive', exact: true })
  await expect(start).toBeInViewport()
  const homeScan = await new AxeBuilder({ page }).include('.home-listening').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(homeScan.violations).toEqual([])
  await start.click()
  await expect(page.locator('.wave-player').getByRole('heading', { name: '[QA] Session fixture', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Cola (3)', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Cola de reproducción' })
  await dialog.getByRole('button', { name: 'Subir [QA] Third video', exact: true }).click()
  await expect(dialog.locator('.queue-item').nth(1)).toHaveAttribute('data-track-id', 'ccccccccccc')
  await expect(dialog.getByRole('status')).toContainText('posición 2 de 3')
  await expect(dialog.getByRole('button', { name: 'Subir [QA] Third video', exact: true })).toBeFocused()
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Session fixture')
  const queueScan = await new AxeBuilder({ page }).include('.queue-panel').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(queueScan.violations).toEqual([])
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Cola (3)', exact: true })).toBeFocused()
})

test('resumes the latest checkpoint directly from home with its saved settings', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wavefm:checkpoints:v1', JSON.stringify([
    { waveId: 'night-drive', options: { vocals: 'all', entry: 0 }, trackId: 'aaaaaaaaaaa', seconds: 12, updatedAt: 100 },
    { waveId: 'focus-deep', options: { vocals: 'instrumental', entry: 1 }, trackId: 'bbbbbbbbbbb', seconds: 42, updatedAt: 200 },
  ])))
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Tu próxima escucha' })).toContainText('Focus Deep')
  await page.getByRole('button', { name: 'Retomar en 0:42', exact: true }).click()
  await expect(page).toHaveURL(/\/wave\/focus-deep\?vocals=instrumental&entry=1$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Second video')
  await expect(page.getByRole('button', { name: 'Sin voces', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Alternativo', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('saves a reordered queue as a personal collection and plays it after reload', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Escuchar Night Drive', exact: true }).click()
  await page.getByRole('button', { name: 'Cola (3)', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Cola de reproducción' })
  await dialog.getByRole('button', { name: 'Subir [QA] Third video', exact: true }).click()
  await dialog.getByRole('button', { name: 'Guardar como colección', exact: true }).click()
  await expect(dialog.getByLabel('Nombre de la colección')).toBeFocused()
  await dialog.getByLabel('Nombre de la colección').fill('Mi recorrido')
  await dialog.getByRole('button', { name: 'Guardar cola', exact: true }).click()
  await expect(dialog.getByRole('status')).toContainText('Colección guardada')
  await page.goto('/biblioteca')
  await page.reload()
  await page.getByRole('button', { name: 'Colecciones', exact: true }).click()
  await page.locator('.collection-card').filter({ hasText: 'Mi recorrido' }).click()
  await expect(page.locator('.collection-track-list > li').nth(1)).toHaveAttribute('data-track-id', 'ccccccccccc')
  await page.getByRole('button', { name: 'Escuchar colección', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Cola (3)', exact: true })).toBeVisible()
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
})
test('saves custom settings, survives reload, shares and removes a wave', async ({ page }) => {
  await page.goto('/wave/good-vibes')
  await page.getByRole('button', { name: 'Sin voces', exact: true }).click()
  await page.getByRole('button', { name: 'Alternativo', exact: true }).click()
  await page.getByLabel('Nombre en tu biblioteca').fill('Mi mañana')
  await page.getByRole('button', { name: 'Guardar wave', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Wave guardada' })).toBeVisible()
  await page.getByRole('button', { name: 'Compartir wave' }).click()
  await expect(page.getByLabel('Enlace a esta selección')).toHaveValue(/\/wave\/good-vibes\?vocals=instrumental&entry=1$/)
  const scan = await new AxeBuilder({ page }).include('.wave-studio').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  await page.goto('/biblioteca')
  await page.reload()
  await expect(page.getByRole('link', { name: 'Mi mañana', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Mi mañana', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sin voces', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Alternativo', exact: true })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.goto('/biblioteca')
  await page.getByRole('button', { name: 'Quitar Mi mañana de tus waves', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Mi mañana', exact: true })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('link', { name: 'Mi mañana', exact: true })).toHaveCount(0)
})
test('opens a checkpoint and recovers after an initial provider error', async ({ page }) => {
  await page.addInitScript(({ options }) => localStorage.setItem('wavefm:checkpoints:v1', JSON.stringify([{ waveId: 'focus-deep', options, trackId: 'aaaaaaaaaaa', seconds: 42, updatedAt: Date.now() }])), { options: DEFAULT_SESSION })
  await page.goto('/wave/focus-deep')
  await expect(page.getByRole('button', { name: 'Retomar en 0:42' })).toBeVisible()
  let failed = false
  await page.route('**/api/wave?**', async route => {
    if (!failed) { failed = true; await route.fulfill({ status: 502, json: { error: 'El proveedor no está disponible. Reintenta.' } }); return }
    await route.fallback()
  })
  await page.getByRole('button', { name: 'Entrar en la wave', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Configurar sesión' }).getByRole('alert')).toContainText('El proveedor no está disponible')
  await page.getByRole('button', { name: 'Retomar en 0:42' }).click()
  await expect(page.getByRole('heading', { name: '[QA] Session fixture', exact: true })).toBeVisible()
  await expect(page.locator('.wave-player').getByRole('heading', { name: 'Focus Deep', exact: true })).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Volver al inicio', exact: true })).toBeVisible()
})
test('all six editorial detail routes offer an explicit start', async ({ page }) => {
  for (const wave of EDITORIAL_WAVES) {
    await page.goto(`/wave/${wave.id}`)
    await expect(page.getByRole('heading', { name: getWaveById(wave.id)!.name, exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Entrar en la wave', exact: true })).toBeEnabled()
  }
})
