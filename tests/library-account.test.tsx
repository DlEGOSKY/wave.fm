import React from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import LibraryAccount from '@/components/waves/LibraryAccount'
import { readList, writeList } from '@/lib/local-store'
import { SAVED_WAVES_KEY } from '@/hooks/useSavedWaves'
import { isSavedWave } from '@/lib/wave-sessions'
const mocks = vi.hoisted(() => ({ read: vi.fn(), sync: vi.fn(), session: vi.fn(), signOut: vi.fn(), otp: vi.fn(), changed: null as null | ((event: string, session: unknown) => void), unsubscribe: vi.fn() }))
vi.mock('@/lib/library-cloud', () => ({
  getLibraryClient: () => ({ auth: { getSession: mocks.session, signInWithOtp: mocks.otp, signOut: mocks.signOut,
    onAuthStateChange: (callback: typeof mocks.changed) => { mocks.changed = callback; return { data: { subscription: { unsubscribe: mocks.unsubscribe } } } } } }),
  readCloudLibrary: mocks.read, synchronizeLibrary: mocks.sync,
}))
const a = { id: 'night-drive:all:0', waveId: 'night-drive', name: 'Mi noche', options: { vocals: 'all' as const, entry: 0 as const }, updatedAt: 100, deleted: false }
const b = { ...a, id: 'jazz-cafe:all:0', waveId: 'jazz-cafe', name: 'Mi café', updatedAt: 200 }
const session = (id = 'alice') => ({ data: { session: { user: { id, email: id + '@example.test' } } }, error: null })
beforeEach(() => {
  vi.clearAllMocks(); localStorage.clear(); writeList(SAVED_WAVES_KEY, [])
  mocks.session.mockResolvedValue(session())
  mocks.read.mockResolvedValue([])
  mocks.sync.mockResolvedValue([a])
})
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); writeList(SAVED_WAVES_KEY, []) })
async function open() { await act(async () => { render(<LibraryAccount />) }) }
async function click(name: string) { await act(async () => { fireEvent.click(screen.getByRole('button', { name })) }) }

it('never reads or uploads a library on sign-in and requires a separate reviewed confirmation', async () => {
  writeList(SAVED_WAVES_KEY, [a])
  await open()
  expect(mocks.read).not.toHaveBeenCalled(); expect(mocks.sync).not.toHaveBeenCalled()
  await click('Revisar sincronización')
  expect(screen.getByText('Mi noche')).toBeTruthy()
  expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Revisa antes de combinar' }))
  expect(mocks.sync).not.toHaveBeenCalled()
  await click('Confirmar sincronización')
  expect(mocks.sync).toHaveBeenCalledWith(expect.anything(), [a], 'alice', expect.any(AbortSignal))
  expect(screen.getByRole('status').textContent).toContain('sincronizadas y guardadas')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Revisar sincronización' }))
})
it('refreshes changed cloud data before any upload, preserving a chance to review it', async () => {
  writeList(SAVED_WAVES_KEY, [a])
  mocks.read.mockResolvedValueOnce([]).mockResolvedValue([b])
  await open(); await click('Revisar sincronización'); await click('Confirmar sincronización')
  expect(mocks.sync).not.toHaveBeenCalled()
  expect(screen.getByText('Mi café')).toBeTruthy()
  expect(screen.getByRole('status').textContent).toContain('cambió desde la revisión')
})
it('refreshes the preview when local edits happen after review and makes cancel write nothing', async () => {
  writeList(SAVED_WAVES_KEY, [a])
  await open(); await click('Revisar sincronización')
  act(() => { writeList(SAVED_WAVES_KEY, [{ ...a, name: 'Nombre nuevo', updatedAt: 300 }]) })
  await click('Confirmar sincronización')
  expect(mocks.sync).not.toHaveBeenCalled()
  expect(screen.getByText('Nombre nuevo')).toBeTruthy()
  await click('Cerrar revisión')
  expect(screen.queryByRole('heading', { name: 'Revisa antes de combinar' })).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Revisar sincronización' }))
})
it('does not import or display a late result after the account changes during review', async () => {
  let finish!: (value: typeof a[]) => void
  mocks.read.mockImplementation(() => new Promise(resolve => { finish = resolve }))
  await open(); await click('Revisar sincronización')
  await act(async () => { mocks.changed?.('SIGNED_IN', session('bob').data.session) })
  await act(async () => { finish([a]) })
  expect(screen.queryByText('Mi noche')).toBeNull()
  expect(screen.getByText('Cuenta: bob@example.test')).toBeTruthy()
  expect(mocks.sync).not.toHaveBeenCalled()
  expect(readList(SAVED_WAVES_KEY, isSavedWave)).toEqual([])
})
it('discards a late successful merge after sign-out instead of copying data to another session', async () => {
  let finish!: (value: typeof a[]) => void
  writeList(SAVED_WAVES_KEY, [a])
  mocks.sync.mockImplementation(() => new Promise(resolve => { finish = resolve }))
  await open(); await click('Revisar sincronización'); await click('Confirmar sincronización')
  await act(async () => { mocks.changed?.('SIGNED_OUT', null) })
  await act(async () => { finish([a, b]) })
  expect(readList(SAVED_WAVES_KEY, isSavedWave)).toEqual([a])
  expect(screen.queryByText('Mi café')).toBeNull()
  expect(screen.getByRole('button', { name: 'Recibir enlace de acceso' })).toBeTruthy()
})
it('reports temporary storage honestly and preserves newer edits made during the request', async () => {
  let finish!: (value: typeof a[]) => void
  writeList(SAVED_WAVES_KEY, [a])
  mocks.read.mockResolvedValue([b])
  mocks.sync.mockImplementation(() => new Promise(resolve => { finish = resolve }))
  await open(); await click('Revisar sincronización'); await click('Confirmar sincronización')
  act(() => { writeList(SAVED_WAVES_KEY, [{ ...a, name: 'Más reciente', updatedAt: 400 }]) })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  await act(async () => { finish([a, b]) })
  expect(screen.getByRole('status').textContent).toContain('solo en esta pestaña')
  expect(readList(SAVED_WAVES_KEY, isSavedWave)).toContainEqual({ ...a, name: 'Más reciente', updatedAt: 400 })
})
it('requires a new review if the account changes inside the atomic merge', async () => {
  writeList(SAVED_WAVES_KEY, [a])
  mocks.sync.mockResolvedValue([a, b])
  await open(); await click('Revisar sincronización'); await click('Confirmar sincronización')
  expect(readList(SAVED_WAVES_KEY, isSavedWave)).toEqual([a])
  expect(screen.getByText('Mi café')).toBeTruthy()
  expect(screen.getByRole('status').textContent).toContain('cambió durante la sincronización')
})
it('bounds a stalled review and ignores its late response', async () => {
  let finish!: (value: typeof a[]) => void
  mocks.read.mockImplementation(() => new Promise(resolve => { finish = resolve }))
  await open()
  vi.useFakeTimers()
  await click('Revisar sincronización')
  await act(async () => { await vi.advanceTimersByTimeAsync(15000) })
  expect(screen.getByRole('status').textContent).toContain('tardó demasiado')
  expect((screen.getByRole('button', { name: 'Revisar sincronización' }) as HTMLButtonElement).disabled).toBe(false)
  await act(async () => { finish([a]) })
  expect(screen.queryByText('Mi noche')).toBeNull()
})
it('allows retrying a failed account initialization instead of leaving the email button disabled', async () => {
  mocks.session.mockResolvedValueOnce({ data: { session: null }, error: new Error('offline') }).mockResolvedValue(session())
  await open()
  expect(screen.getByRole('button', { name: 'Reintentar cuenta' })).toBeTruthy()
  await click('Reintentar cuenta')
  expect(screen.getByText('Cuenta: alice@example.test')).toBeTruthy()
})
