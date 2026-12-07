import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
const wave = { id: 'night-drive:all:0', waveId: 'night-drive', name: '[QA] Mi noche', options: { vocals: 'all', entry: 0 }, updatedAt: 100, deleted: false }
const remoteWave = { ...wave, id: 'jazz-cafe:all:0', waveId: 'jazz-cafe', name: '[QA] Mi café', updatedAt: 200 }

test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube.com/iframe_api', route => route.abort())
  await page.route('**/api/status', route => route.fulfill({ json: { catalogConfigured: false } }))
  // Fake account lives only in the build configured for browser verification.
  await page.addInitScript(({ wave }) => {
    const user = { id: '00000000-0000-4000-8000-000000000001', email: 'qa@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' }
    const token = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })) + '.' + btoa(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600, role: 'authenticated' })) + '.test-signature'
    localStorage.setItem('sb-wavefm-tests-auth-token', JSON.stringify({ access_token: token, refresh_token: 'fixture-refresh', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user }))
    if (!localStorage.getItem('wavefm:saved-waves:v1')) localStorage.setItem('wavefm:saved-waves:v1', JSON.stringify([wave]))
  }, { wave })
  await page.route('https://wavefm-tests.invalid/auth/v1/**', route => route.fulfill({ json: {} }))
})
test('reviews both directions without writing, confirms explicitly and preserves local persistence', async ({ page }) => {
  let reads = 0, writes = 0
  await page.route('https://wavefm-tests.invalid/rest/v1/saved_waves?**', route => { reads++; return route.fulfill({ json: [{ document: remoteWave }] }) })
  await page.route('https://wavefm-tests.invalid/rest/v1/rpc/merge_saved_waves', route => {
    writes++
    expect(route.request().postDataJSON()).toEqual({ documents: [wave] })
    return route.fulfill({ json: [remoteWave, wave] })
  })
  await page.goto('/biblioteca')
  await expect(page.getByText('Cuenta: qa@example.test', { exact: true })).toBeVisible()
  expect(reads).toBe(0); expect(writes).toBe(0)
  await page.getByRole('button', { name: 'Revisar sincronización', exact: true }).click()
  const preview = page.locator('.library-sync-preview')
  await expect(preview.getByRole('heading', { name: 'Revisa antes de combinar', exact: true })).toBeFocused()
  await expect(preview).toContainText('[QA] Mi noche')
  await expect(preview).toContainText('[QA] Mi café')
  expect(writes).toBe(0)
  const scan = await new AxeBuilder({ page }).include('.library-account').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(scan.violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(await preview.locator('button').evaluateAll(buttons => buttons.every(button => { const r = button.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 }))).toBe(true)
  await page.screenshot({ path: test.info().outputPath('sync-review.png'), fullPage: true })
  await preview.getByRole('button', { name: 'Confirmar sincronización', exact: true }).click()
  await expect(page.locator('.library-account').getByRole('status')).toContainText('sincronizadas y guardadas')
  await expect(page.getByRole('button', { name: 'Revisar sincronización', exact: true })).toBeFocused()
  expect(writes).toBe(1); expect(reads).toBe(2)
  await page.reload()
  await expect(page.locator('.saved-card').filter({ hasText: '[QA] Mi café' })).toBeVisible()
})
test('refreshes a changed cloud library and closes the review without uploading', async ({ page }) => {
  let reads = 0, writes = 0
  await page.route('https://wavefm-tests.invalid/rest/v1/saved_waves?**', route => { reads++; return route.fulfill({ json: reads === 1 ? [] : [{ document: remoteWave }] }) })
  await page.route('https://wavefm-tests.invalid/rest/v1/rpc/merge_saved_waves', route => { writes++; return route.fulfill({ json: [] }) })
  await page.goto('/biblioteca')
  await page.getByRole('button', { name: 'Revisar sincronización', exact: true }).click()
  await page.getByRole('button', { name: 'Confirmar sincronización', exact: true }).click()
  await expect(page.locator('.library-account').getByRole('status')).toContainText('cambió desde la revisión')
  await expect(page.locator('.library-sync-preview')).toContainText('[QA] Mi café')
  expect(writes).toBe(0)
  await page.getByRole('button', { name: 'Cerrar revisión', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Revisar sincronización', exact: true })).toBeFocused()
  expect(writes).toBe(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wavefm:saved-waves:v1')!).length)).toBe(1)
})
test('recovers review errors and reports matching libraries without an unnecessary write', async ({ page }) => {
  let reads = 0, writes = 0
  await page.route('https://wavefm-tests.invalid/rest/v1/saved_waves?**', route => {
    reads++
    return reads === 1 ? route.fulfill({ status: 403, json: { message: 'Fixture denied' } }) : route.fulfill({ json: [{ document: wave }] })
  })
  await page.route('https://wavefm-tests.invalid/rest/v1/rpc/merge_saved_waves', route => { writes++; return route.fulfill({ json: [wave] }) })
  await page.goto('/biblioteca')
  await page.getByRole('button', { name: 'Revisar sincronización', exact: true }).click()
  await expect(page.locator('.library-account').getByRole('status')).toContainText('No se pudo revisar tu cuenta')
  await page.getByRole('button', { name: 'Revisar sincronización', exact: true }).click()
  await expect(page.locator('.library-sync-preview')).toContainText('ya coinciden')
  await expect(page.getByRole('button', { name: 'Confirmar sincronización', exact: true })).toHaveCount(0)
  expect(writes).toBe(0)
})
