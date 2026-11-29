import React from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import CollectionPicker from '@/components/waves/CollectionPicker'
import { COLLECTIONS_KEY } from '@/lib/collections'
import { readList, writeList } from '@/lib/local-store'
import { isCollection } from '@/lib/collections'
const toast = vi.hoisted(() => vi.fn())
vi.mock('@/components/ui/ToastSystem', () => ({ useToast: () => ({ showToast: toast }) }))
const track = { id: 'aaaaaaaaaaa', title: 'Video de ejemplo', channel: 'Canal de ejemplo', duration: 100, thumbnail: '' }
const collection = (id: string, tracks = [] as typeof track[], archived = false) => ({ id, name: 'Colección ' + id, tracks, archived, artworkId: 'night-drive', updatedAt: 1 })
beforeEach(() => { localStorage.clear(); writeList(COLLECTIONS_KEY, []); toast.mockClear() })
afterEach(() => { cleanup(); vi.restoreAllMocks(); writeList(COLLECTIONS_KEY, []) })

it('creates a collection containing the selected video and chosen original artwork', () => {
  const close = vi.fn()
  render(<CollectionPicker track={track} artworkId="focus-deep" onClose={close} />)
  fireEvent.click(screen.getByRole('button', { name: 'Crear una colección' }))
  expect(document.activeElement).toBe(screen.getByLabelText('Nombre de la nueva colección'))
  fireEvent.change(screen.getByLabelText('Nombre de la nueva colección'), { target: { value: 'Mi recorrido' } })
  fireEvent.click(screen.getByRole('button', { name: 'Portada Jazz Cafe' }))
  fireEvent.click(screen.getByRole('button', { name: 'Crear y añadir video' }))
  expect(readList(COLLECTIONS_KEY, isCollection)[0]).toMatchObject({ name: 'Mi recorrido', artworkId: 'jazz-cafe', tracks: [track] })
  expect(close).toHaveBeenCalledOnce()
  expect(toast).toHaveBeenCalledWith('Colección creada con el video.', 'wave')
})
it('disables duplicates and full collections while preserving existing order on addition', () => {
  const other = { ...track, id: 'bbbbbbbbbbb', title: 'Otro video' }
  const full = Array.from({ length: 100 }, (_, i) => ({ ...track, id: i.toString().padStart(11, '0') }))
  writeList(COLLECTIONS_KEY, [collection('duplicate', [track]), collection('full', full), collection('destination', [other])])
  render(<CollectionPicker track={track} onClose={vi.fn()} />)
  expect((screen.getByRole('button', { name: /Colección duplicate/ }) as HTMLButtonElement).disabled).toBe(true)
  expect((screen.getByRole('button', { name: /Colección full/ }) as HTMLButtonElement).disabled).toBe(true)
  fireEvent.click(screen.getByRole('button', { name: /Colección destination/ }))
  expect(readList(COLLECTIONS_KEY, isCollection).find(item => item.id === 'destination')?.tracks).toEqual([other, track])
})
it('counts archived collections toward the limit and hides them from destinations', () => {
  writeList(COLLECTIONS_KEY, Array.from({ length: 20 }, (_, i) => collection(String(i), [], true)))
  render(<CollectionPicker track={track} onClose={vi.fn()} />)
  expect((screen.getByRole('button', { name: 'Crear una colección' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.queryByRole('button', { name: /Colección 0/ })).toBeNull()
  expect(screen.getByText(/incluidas las archivadas/)).toBeTruthy()
})
it('keeps storage failures visible and retains the change in this tab without claiming permanence', () => {
  writeList(COLLECTIONS_KEY, [collection('destination')])
  const close = vi.fn()
  render(<CollectionPicker track={track} onClose={close} />)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Quota', 'QuotaExceededError') })
  fireEvent.click(screen.getByRole('button', { name: /Colección destination/ }))
  expect(screen.getByRole('status').textContent).toContain('solo en esta pestaña')
  expect(readList(COLLECTIONS_KEY, isCollection)[0].tracks).toEqual([track])
  expect(close).not.toHaveBeenCalled()
  expect(toast).not.toHaveBeenCalled()
})
it('reports a destination archived by another tab without overwriting it', () => {
  writeList(COLLECTIONS_KEY, [collection('destination')])
  render(<CollectionPicker track={track} onClose={vi.fn()} />)
  act(() => localStorage.setItem(COLLECTIONS_KEY, JSON.stringify([collection('destination', [], true)])))
  fireEvent.click(screen.getByRole('button', { name: /Colección destination/ }))
  expect(screen.getByRole('alert').textContent).toMatch(/Restaura la colección/)
  expect(readList(COLLECTIONS_KEY, isCollection)[0]).toMatchObject({ archived: true, tracks: [] })
})
