import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { getWaveById } from '../../lib/waves'

const tracks = [
  { id: 'aaaaaaaaaaa', title: '[QA] Alpha', channel: '[QA] Canal', thumbnail: '', duration: 100 },
  { id: 'bbbbbbbbbbb', title: '[QA] Beta', channel: '[QA] Canal', thumbnail: '', duration: 90 },
]
test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.abort())
  await page.route('**/api/status', route => route.fulfill({ json: { catalogConfigured: false } }))
  await page.route('**/api/search?**', route => route.fulfill({ json: { tracks, fromCache: false } }))
  await page.route('**/api/wave?**', route => route.fulfill({ json: { wave: getWaveById('night-drive'), tracks, fromCache: false } }))
})
test('creates a collection from search, traps focus and persists without playing the video', async ({ page }) => {
  await page.goto('/explorar?q=alpha')
  const trigger = page.getByRole('button', { name: 'Añadir [QA] Beta a una colección', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Guardar en colección', exact: true })
  const close = dialog.getByRole('button', { name: 'Cerrar selector de colecciones' })
  await expect(close).toBeFocused()
  await close.press('Shift+Tab')
  await expect(dialog.getByRole('button', { name: 'Crear una colección', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await trigger.click()
  await dialog.getByRole('button', { name: 'Crear una colección', exact: true }).click()
  await expect(dialog.getByLabel('Nombre de la nueva colección')).toBeFocused()
  await dialog.getByLabel('Nombre de la nueva colección').fill('Mis descubrimientos')
  await dialog.getByRole('button', { name: 'Portada Focus Deep', exact: true }).click()
  const scan = await new AxeBuilder({ page }).include('.collection-picker').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(await dialog.locator('button').evaluateAll(buttons => buttons.filter(button => {
    const r = button.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5
  }).length)).toBe(0)
  await dialog.getByRole('button', { name: 'Crear y añadir video', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.reload()
  await page.getByRole('button', { name: 'Añadir [QA] Beta a una colección', exact: true }).click()
  await expect(dialog.getByRole('button', { name: /Mis descubrimientos Ya está aquí/ })).toBeDisabled()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Biblioteca', exact: true }).click()
  await page.getByRole('button', { name: 'Colecciones', exact: true }).click()
  await page.locator('.collection-card').filter({ hasText: 'Mis descubrimientos' }).click()
  await expect(page.getByRole('button', { name: 'Reproducir [QA] Beta', exact: true })).toBeVisible()
  await expect(page.locator('.collection-detail-art [data-artwork]')).toHaveAttribute('data-artwork', 'focus-deep')
})
test('adds the current video without changing the active wave or queue and prevents duplicates', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wavefm:collections:v1', JSON.stringify([
    { id: 'trip', name: 'Mi viaje', artworkId: 'jazz-cafe', tracks: [], archived: false, updatedAt: 1 },
    { id: 'archive', name: 'Mi archivo', artworkId: 'night-drive', tracks: [], archived: true, updatedAt: 1 },
  ])))
  await page.goto('/wave/night-drive')
  await page.getByRole('button', { name: 'Entrar en la wave', exact: true }).click()
  const trigger = page.getByRole('button', { name: 'Añadir [QA] Alpha a una colección', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Guardar en colección', exact: true })
  await expect(dialog.getByRole('button', { name: /Mi archivo/ })).toHaveCount(0)
  await expect(dialog).toContainText('1 colección archivada')
  const scan = await new AxeBuilder({ page }).include('.collection-picker').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  await dialog.getByRole('button', { name: /Mi viaje 0 videos/ }).click()
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Alpha')
  await expect(page.locator('.wave-player').getByRole('heading', { name: 'Night Drive', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cola (2)', exact: true })).toBeVisible()
  await trigger.click()
  await expect(dialog.getByRole('button', { name: /Mi viaje Ya está aquí/ })).toBeDisabled()
  await page.keyboard.press('Escape')
})
