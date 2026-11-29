import React from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
import { apiGet } from '@/lib/api'
const mocks = vi.hoisted(() => ({ playSelection: vi.fn(), push: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mocks.push }) }))
vi.mock('@/context/PlayerContext', () => ({ usePlayer: () => ({ playSelection: mocks.playSelection }) }))
vi.mock('@/lib/api', () => ({ apiGet: vi.fn() }))
const track = { id: 'M7lc1UVf-VE', title: 'Demo', channel: 'Channel', thumbnail: '', duration: 0 }
beforeEach(() => { vi.mocked(apiGet).mockReset(); mocks.playSelection.mockReset(); mocks.push.mockReset() })
afterEach(cleanup)
it('waits for an explicit play choice after showing the real metadata', async () => {
  vi.mocked(apiGet).mockResolvedValue({ track })
  render(<YouTubeLinkForm />)
  fireEvent.change(screen.getByLabelText('Enlace de YouTube'), { target: { value: 'https://youtu.be/M7lc1UVf-VE' } })
  await act(async () => { fireEvent.submit(screen.getByRole('button', { name: 'Comprobar enlace' }).closest('form')!) })
  expect(screen.getByText('Demo')).toBeTruthy()
  expect(mocks.playSelection).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Reproducir video' }))
  expect(mocks.playSelection).toHaveBeenCalledWith([track])
  expect(mocks.push).toHaveBeenCalledWith('/reproductor')
})
it('discards an obsolete response when the link changes, including a provider that ignores abort', async () => {
  let resolve!: (data: unknown) => void
  vi.mocked(apiGet).mockImplementation(() => new Promise(done => { resolve = done }))
  render(<YouTubeLinkForm />)
  const input = screen.getByLabelText('Enlace de YouTube')
  fireEvent.change(input, { target: { value: 'https://youtu.be/M7lc1UVf-VE' } })
  fireEvent.submit(screen.getByRole('button', { name: 'Comprobar enlace' }).closest('form')!)
  fireEvent.change(input, { target: { value: 'https://youtu.be/jNQXAC9IVRw' } })
  await act(async () => resolve({ track }))
  expect(screen.queryByText('Demo')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Reproducir video' })).toBeNull()
})
it('offers an actionable provider error without starting playback', async () => {
  vi.mocked(apiGet).mockRejectedValue(new Error('YouTube no está disponible'))
  render(<YouTubeLinkForm />)
  fireEvent.change(screen.getByLabelText('Enlace de YouTube'), { target: { value: 'https://youtu.be/M7lc1UVf-VE' } })
  await act(async () => { fireEvent.submit(screen.getByRole('button', { name: 'Comprobar enlace' }).closest('form')!) })
  expect(screen.getByRole('alert').textContent).toContain('no está disponible')
  expect(mocks.playSelection).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Comprobar enlace' }).hasAttribute('disabled')).toBe(false)
})
