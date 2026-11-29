import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { getWaveById } from '../../lib/waves'

const a = { id: 'aaaaaaaaaaa', title: '[QA] Alpha', channel: '[QA] Canal', thumbnail: '', duration: 100 }
const b = { ...a, id: 'bbbbbbbbbbb', title: '[QA] Beta' }
test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.abort())
  await page.route('**/api/status', route => route.fulfill({ json: { catalogConfigured: false } }))
  await page.route('**/api/wave?**', route => route.fulfill({ json: { wave: getWaveById('night-drive'), tracks: [a, b], fromCache: false } }))
  await page.route('**/api/video?**', route => route.fulfill({ json: { track: b } }))
})
test('shows the saved personal selection after reload and restores its order only on request', async ({ page }) => {
  await page.addInitScript(({ queue }) => {
    if (!localStorage.getItem('wavefm:personal-session:v1')) localStorage.setItem('wavefm:personal-session:v1', JSON.stringify([{ id: 'latest', queue, trackId: 'aaaaaaaaaaa', seconds: 42, updatedAt: 1000 }]))
  }, { queue: [b, a] })
  await page.goto('/reproductor')
  await expect(page.getByRole('heading', { name: 'Tu selección te espera.', exact: true })).toBeVisible()
  await expect(page.locator('.personal-resume')).toContainText('Video 2 de 2')
  await expect(page.locator('iframe')).toHaveCount(0)
  const scan = await new AxeBuilder({ page }).include('.personal-resume').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.reload()
  await page.getByRole('button', { name: 'Retomar selección en 0:42', exact: true }).click()
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Alpha')
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
  await page.getByRole('button', { name: 'Cola (2)', exact: true }).click()
  await expect(page.getByRole('dialog').locator('.queue-item').first()).toHaveAttribute('data-track-id', 'bbbbbbbbbbb')
})
test('prioritizes the newest confirmed personal session on home', async ({ page }) => {
  await page.addInitScript(({ queue }) => {
    localStorage.setItem('wavefm:personal-session:v1', JSON.stringify([{ id: 'latest', queue, trackId: 'aaaaaaaaaaa', seconds: 42, updatedAt: 2000 }]))
    localStorage.setItem('wavefm:checkpoints:v1', JSON.stringify([{ waveId: 'night-drive', options: { vocals: 'all', entry: 0 }, trackId: '8GW6sLrK40k', seconds: 12, updatedAt: 1000 }]))
  }, { queue: [b, a] })
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Tu próxima escucha' })).toContainText('[QA] Alpha')
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.getByRole('button', { name: 'Retomar en 0:42', exact: true }).click()
  await expect(page).toHaveURL(/\/reproductor$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Alpha')
  await expect(page.getByRole('button', { name: 'Cola (2)', exact: true })).toBeVisible()
})
test('ignores a corrupt personal snapshot and offers the normal player entry', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('wavefm:personal-session:v1', JSON.stringify([{ id: 'latest', queue: [], trackId: 'missing', seconds: -1, updatedAt: 1 }])))
  await page.goto('/reproductor')
  await expect(page.locator('.personal-resume')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Comprobar enlace', exact: true })).toBeVisible()
  await expect(page.locator('iframe')).toHaveCount(0)
})
test('opens a pasted video as its own personal selection after a wave', async ({ page }) => {
  await page.goto('/wave/night-drive')
  await page.getByRole('button', { name: 'Entrar en la wave', exact: true }).click()
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Alpha')
  await page.getByRole('link', { name: 'Explorar', exact: true }).click()
  await page.getByText('Más formas de escuchar', { exact: true }).click()
  await page.getByRole('textbox', { name: 'Enlace de YouTube', exact: true }).fill('https://www.youtube.com/watch?v=bbbbbbbbbbb')
  await page.getByRole('button', { name: 'Comprobar enlace', exact: true }).click()
  await page.getByRole('button', { name: 'Reproducir video', exact: true }).click()
  await expect(page).toHaveURL(/\/reproductor$/)
  await expect(page.locator('.now-playing h2')).toHaveText('[QA] Beta')
  await expect(page.locator('.wave-player')).toContainText('SELECCIÓN PERSONAL')
  await expect(page.getByRole('button', { name: 'Cola (1)', exact: true })).toBeVisible()
})
