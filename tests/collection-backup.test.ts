import { expect, it } from 'vitest'
import { copyImportedCollections, exportCollectionBackup, MAX_BACKUP_BYTES, parseCollectionBackup } from '@/lib/collection-backup'
import { TrackCollection } from '@/lib/collections'
const track = { id: 'aaaaaaaaaaa', title: 'A', channel: 'Artist', thumbnail: 'https://i.ytimg.com/vi/aaaaaaaaaaa/hqdefault.jpg', duration: 100 }
const original: TrackCollection = { id: 'old', name: 'Mi viaje', artworkId: 'night-drive', tracks: [track, { ...track, id: 'bbbbbbbbbbb', title: 'B' }], archived: true, updatedAt: 1 }
const packet = (collections: unknown[]) => JSON.stringify({ format: 'wave.fm.collections', version: 1, collections })
it('round trips metadata, order and archive state while stripping unrelated fields', () => {
  const extra = { ...original, privateAccount: 'never exported', tracks: [{ ...track, token: 'never exported' }, original.tracks[1]] }
  const exported = exportCollectionBackup([extra])
  expect(exported).not.toContain('never exported')
  expect(parseCollectionBackup(exported)).toEqual([original])
})
it('rejects corrupt, unsupported and empty backups', () => {
  for (const text of ['{', 'null', '{}', '[]', packet([]), packet([null]), packet([{ ...original, artworkId: 'unknown' }]), packet([{ ...original, tracks: [track, track] }]), packet([original]).replace('"version":1', '"version":2')]) expect(() => parseCollectionBackup(text)).toThrow()
})
it('rejects unsafe thumbnails and oversized or unbounded metadata before import', () => {
  for (const changed of [{ thumbnail: 'https://example.org/tracker' }, { thumbnail: 'javascript:alert(1)' }, { title: 'x'.repeat(301) }, { channel: 'x'.repeat(201) }, { duration: Infinity }]) expect(() => parseCollectionBackup(packet([{ ...original, tracks: [{ ...track, ...changed }] }]))).toThrow()
  expect(() => parseCollectionBackup(' '.repeat(MAX_BACKUP_BYTES + 1))).toThrow('2 MB')
  expect(() => parseCollectionBackup('é'.repeat(MAX_BACKUP_BYTES / 2 + 1))).toThrow('2 MB')
})
it('rejects duplicate names or identifiers and excessive collection counts', () => {
  for (const records of [[original, { ...original, name: 'Another' }], [original, { ...original, id: 'other', name: ' MI VIAJE ' }], Array.from({ length: 21 }, (_, i) => ({ ...original, id: String(i), name: String(i) }))]) expect(() => parseCollectionBackup(packet(records))).toThrow()
})
it('imports new identities and collision free names without changing existing data', () => {
  const current = [original, { ...original, id: 'copy', name: 'Mi viaje (copia)' }]
  const before = JSON.stringify(current)
  const result = copyImportedCollections(current, [original])
  expect(JSON.stringify(current)).toBe(before)
  expect(result.slice(1)).toEqual(current)
  expect(result[0]).toMatchObject({ name: 'Mi viaje (copia 2)', tracks: original.tracks, archived: true })
  expect(result[0].id).not.toBe(original.id)
  expect(result[0].updatedAt).toBeGreaterThan(1)
})
it('rejects the entire import when fresh storage has insufficient capacity', () => {
  const current = Array.from({ length: 20 }, (_, i) => ({ ...original, id: String(i), name: String(i) }))
  expect(() => copyImportedCollections(current, [original])).toThrow('20 colecciones')
  expect(current).toHaveLength(20)
})
it('keeps names within the limit when adding repeated copies', () => {
  const long = { ...original, name: 'x'.repeat(60) }
  const once = copyImportedCollections([long], [long])
  const twice = copyImportedCollections(once, [long])
  expect(new Set(twice.map(item => item.name)).size).toBe(3)
  expect(twice.every(item => item.name.length <= 60)).toBe(true)
})
