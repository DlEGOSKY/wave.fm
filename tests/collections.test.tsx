import React, { useLayoutEffect } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useCollections } from '@/hooks/useCollections'
import { COLLECTIONS_KEY, isCollection } from '@/lib/collections'
import { writeList } from '@/lib/local-store'
const a = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', duration: 100, thumbnail: '' }
const b = { ...a, id: 'bbbbbbbbbbb', title: 'B' }
let library: ReturnType<typeof useCollections>
let other: ReturnType<typeof useCollections>
function Probe({ second = false }: { second?: boolean }) { const value = useCollections(); useLayoutEffect(() => { if (second) other = value; else library = value }); return null }
beforeEach(() => { localStorage.clear(); writeList(COLLECTIONS_KEY, []) })
afterEach(() => { cleanup(); vi.restoreAllMocks(); writeList(COLLECTIONS_KEY, []) })
function requireUndo(result: ReturnType<typeof library.removeTrack>) { if (!result.ok) throw new Error(result.message); return result.undo }
function create() { act(() => { library.create('Mi colección', 'night-drive') }); return library.collections[0].id }

it('creates and edits a named collection with an original artwork, shared across readers', () => {
  render(<><Probe /><Probe second /></>)
  const id = create()
  act(() => { library.rename(id, 'Mi tarde', 'jazz-cafe') })
  expect(other.collections[0]).toMatchObject({ name: 'Mi tarde', artworkId: 'jazz-cafe' })
  expect(JSON.parse(localStorage.getItem(COLLECTIONS_KEY)!)[0].name).toBe('Mi tarde')
  let result: ReturnType<typeof library.create> | undefined
  act(() => { result = library.create(' MI TARDE ', 'focus-deep') })
  expect(result?.ok).toBe(false)
  expect(library.collections).toHaveLength(1)
})
it('saves a complete queue atomically in its current order without changing its tracks', () => {
  render(<Probe />)
  const queue = [b, a, b]
  act(() => { library.create('Mi recorrido', 'jazz-cafe', queue) })
  expect(library.collections[0].tracks).toEqual([b, a])
  expect(queue).toEqual([b, a, b])
  expect(library.collections[0].artworkId).toBe('jazz-cafe')
})
it('keeps tracks independent from favorites, deduplicates additions and preserves manual order', () => {
  render(<Probe />)
  const id = create()
  act(() => { library.addTracks(id, [a, b, a]) })
  expect(library.collections[0].tracks.map(track => track.id)).toEqual([a.id, b.id])
  localStorage.setItem('wavefm:favoritos', '[]')
  window.dispatchEvent(new StorageEvent('storage', { key: 'wavefm:favoritos' }))
  expect(library.collections[0].tracks).toHaveLength(2)
  act(() => { library.moveTrack(id, b.id, -1) })
  expect(library.collections[0].tracks.map(track => track.id)).toEqual([b.id, a.id])
  act(() => { library.removeTrack(id, a.id) })
  expect(library.collections[0].tracks).toEqual([b])
})
it('archives and restores the complete collection after a fresh reader mounts', () => {
  const first = render(<Probe />)
  const id = create()
  act(() => { library.addTracks(id, [a, b]); library.archive(id, true) })
  expect(library.collections).toEqual([])
  first.unmount()
  render(<Probe />)
  expect(library.archived[0].tracks).toEqual([a, b])
  act(() => { library.archive(id, false) })
  expect(library.collections[0].tracks).toEqual([a, b])
})
it('does not drop an edit made by another tab before a later update', () => {
  render(<Probe />)
  const id = create()
  const record = library.collections[0]
  act(() => {
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify([{ ...record, name: 'Otra pestaña', tracks: [a] }]))
    window.dispatchEvent(new StorageEvent('storage', { key: COLLECTIONS_KEY }))
    library.addTracks(id, [b])
  })
  expect(library.collections[0]).toMatchObject({ name: 'Otra pestaña', tracks: [a, b] })
})
it('rejects corrupt records, duplicate track IDs, invalid art and oversized collections', () => {
  const record = { id: 'collection-a', name: 'A', artworkId: 'night-drive', tracks: [a], archived: false, updatedAt: 1 }
  expect(isCollection(record)).toBe(true)
  for (const invalid of [null, {}, { ...record, tracks: [a, a] }, { ...record, artworkId: 'unknown' }, { ...record, name: ' ' }, { ...record, updatedAt: NaN }, { ...record, tracks: [null] }]) expect(isCollection(invalid)).toBe(false)
  render(<Probe />)
  const id = create()
  const tracks = Array.from({ length: 101 }, (_, i) => ({ ...a, id: i.toString().padStart(11, '0') }))
  let result: ReturnType<typeof library.addTracks> | undefined
  act(() => { result = library.addTracks(id, tracks) })
  expect(result?.ok).toBe(false)
  expect(library.collections[0].tracks).toEqual([])
})
it('preserves existing collections when storage fails and reports temporary persistence', () => {
  render(<Probe />)
  const id = create()
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  let result: ReturnType<typeof library.addTracks> | undefined
  act(() => { result = library.addTracks(id, [a]) })
  expect(result).toMatchObject({ ok: true, persisted: false })
  expect(library.collections[0].tracks).toEqual([a])
})

it('imports copies atomically using fresh storage and reports quota failure', () => {
  render(<Probe />)
  const id = create()
  const incoming = { ...library.collections[0], tracks: [b, a], archived: true }
  act(() => { library.rename(id, 'Nombre actualizado', 'focus-deep') })
  let result: ReturnType<typeof library.importCollections> | undefined
  act(() => { result = library.importCollections([incoming]) })
  expect(result).toMatchObject({ ok: true, persisted: true })
  expect(library.collections[0]).toMatchObject({ id, name: 'Nombre actualizado' })
  expect(library.archived[0]).toMatchObject({ name: 'Mi colección', tracks: [b, a] })
  expect(library.archived[0].id).not.toBe(id)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  act(() => { result = library.importCollections([incoming]) })
  expect(result).toMatchObject({ ok: true, persisted: false })
  expect(library.collections[0].name).toBe('Nombre actualizado')
  expect(library.archived.map(item => item.name)).toContain('Mi colección (copia)')
})

it('restores a removed video in its original position without changing favorites', () => {
  render(<Probe />)
  const id = create()
  const c = { ...a, id: 'ccccccccccc', title: 'C' }
  act(() => { library.addTracks(id, [a, b, c]) })
  let removed!: ReturnType<typeof library.removeTrack>
  act(() => { removed = library.removeTrack(id, b.id) })
  expect(library.collections[0].tracks).toEqual([a, c])
  if (!removed.ok) throw new Error('Expected removable video')
  act(() => { library.restoreTrack(requireUndo(removed)) })
  expect(library.collections[0].tracks).toEqual([a, b, c])
  expect(localStorage.getItem('wavefm:favoritos')).toBeNull()
})
it('restores against fresh storage while preserving another tabs rename, artwork and added videos', () => {
  render(<Probe />)
  const id = create()
  const c = { ...a, id: 'ccccccccccc', title: 'C' }
  const d = { ...a, id: 'ddddddddddd', title: 'D' }
  act(() => { library.addTracks(id, [a, b, c]) })
  let removed!: ReturnType<typeof library.removeTrack>
  act(() => { removed = library.removeTrack(id, b.id) })
  if (!removed.ok) throw new Error('Expected removable video')
  const record = library.collections[0]
  localStorage.setItem(COLLECTIONS_KEY, JSON.stringify([{ ...record, name: 'Otra pestaña', artworkId: 'focus-deep', tracks: [d, a, c] }]))
  act(() => { library.restoreTrack(requireUndo(removed)) })
  expect(library.collections[0]).toMatchObject({ name: 'Otra pestaña', artworkId: 'focus-deep', tracks: [d, a, b, c] })
})
it('uses the remaining previous neighbour or bounded original index after concurrent removals', () => {
  render(<Probe />)
  const id = create()
  const c = { ...a, id: 'ccccccccccc', title: 'C' }
  act(() => { library.addTracks(id, [a, b, c]) })
  let removed!: ReturnType<typeof library.removeTrack>
  act(() => { removed = library.removeTrack(id, b.id) })
  if (!removed.ok) throw new Error('Expected removable video')
  act(() => { library.removeTrack(id, c.id); library.restoreTrack(requireUndo(removed)) })
  expect(library.collections[0].tracks).toEqual([a, b])
  act(() => { removed = library.removeTrack(id, b.id); library.removeTrack(id, a.id) })
  if (!removed.ok) throw new Error('Expected removable video')
  act(() => { library.restoreTrack(requireUndo(removed)) })
  expect(library.collections[0].tracks).toEqual([b])
})
it('rejects duplicate restores without overwriting newer video metadata', () => {
  render(<Probe />)
  const id = create()
  act(() => { library.addTracks(id, [a, b]) })
  let removed!: ReturnType<typeof library.removeTrack>
  act(() => { removed = library.removeTrack(id, b.id) })
  if (!removed.ok) throw new Error('Expected removable video')
  act(() => { library.addTracks(id, [{ ...b, title: 'B actualizado' }]) })
  let result!: ReturnType<typeof library.restoreTrack>
  act(() => { result = library.restoreTrack(requireUndo(removed)) })
  expect(result).toMatchObject({ ok: false })
  expect(library.collections[0].tracks).toEqual([a, { ...b, title: 'B actualizado' }])
})
it('refuses restores into archived, missing or full collections and retains their records', () => {
  render(<Probe />)
  const id = create()
  act(() => { library.addTracks(id, [a]) })
  let removed!: ReturnType<typeof library.removeTrack>
  act(() => { removed = library.removeTrack(id, a.id) })
  if (!removed.ok) throw new Error('Expected removable video')
  let result!: ReturnType<typeof library.restoreTrack>
  act(() => { library.archive(id, true); result = library.restoreTrack(requireUndo(removed)) })
  expect(result).toMatchObject({ ok: false })
  expect(library.archived[0].tracks).toEqual([])
  act(() => { library.archive(id, false); library.addTracks(id, Array.from({ length: 100 }, (_, index) => ({ ...a, id: String(index).padStart(11, '0') }))); result = library.restoreTrack(requireUndo(removed)) })
  expect(result).toMatchObject({ ok: false })
  expect(library.collections[0].tracks).toHaveLength(100)
  localStorage.setItem(COLLECTIONS_KEY, '[]')
  act(() => { result = library.restoreTrack(requireUndo(removed)) })
  expect(result).toMatchObject({ ok: false })
  expect(localStorage.getItem(COLLECTIONS_KEY)).toBe('[]')
})
it('preserves a removed video in this tab when storage rejects its restoration', () => {
  render(<Probe />)
  const id = create()
  act(() => { library.addTracks(id, [a]) })
  let removed!: ReturnType<typeof library.removeTrack>
  act(() => { removed = library.removeTrack(id, a.id) })
  if (!removed.ok) throw new Error('Expected removable video')
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  let result!: ReturnType<typeof library.restoreTrack>
  act(() => { result = library.restoreTrack(requireUndo(removed)) })
  expect(result).toMatchObject({ ok: true, persisted: false })
  expect(library.collections[0].tracks).toEqual([a])
})
it('reports already removed or archived videos instead of inventing undo records', () => {
  render(<Probe />)
  const id = create()
  act(() => { library.addTracks(id, [a]) })
  let result!: ReturnType<typeof library.removeTrack>
  act(() => { result = library.removeTrack(id, b.id) })
  expect(result).toMatchObject({ ok: false })
  act(() => { library.archive(id, true); result = library.removeTrack(id, a.id) })
  expect(result).toMatchObject({ ok: false })
  expect(library.archived[0].tracks).toEqual([a])
})
