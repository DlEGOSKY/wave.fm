import { expect, it } from 'vitest'
import { cloudDocuments, libraryFingerprint, reviewLibrary, validateCloudDocuments } from '@/lib/library-sync'
import { DEFAULT_SESSION } from '@/lib/wave-sessions'
const a = { id: 'night-drive:all:0', waveId: 'night-drive', name: 'Mi noche', options: DEFAULT_SESSION, updatedAt: 100, deleted: false }
const b = { ...a, id: 'jazz-cafe:all:0', waveId: 'jazz-cafe', name: 'Mi café' }
it('previews uploads and downloads without mutating either library', () => {
  const local = [a], remote = [b]
  expect(reviewLibrary(local, remote)).toEqual({ active: 2, changes: [{ record: b, direction: 'download' }, { record: a, direction: 'upload' }] })
  expect(local).toEqual([a]); expect(remote).toEqual([b])
})
it('matches server ties, keeps the newer record and lets deletion win equal timestamps', () => {
  expect(reviewLibrary([a], [{ ...a, name: 'Nombre en cuenta' }]).changes).toEqual([{ record: { ...a, name: 'Nombre en cuenta' }, direction: 'download' }])
  expect(reviewLibrary([{ ...a, updatedAt: 200 }], [a]).changes[0].direction).toBe('upload')
  expect(reviewLibrary([a], [{ ...a, deleted: true }])).toEqual({ active: 0, changes: [{ record: { ...a, deleted: true }, direction: 'download' }] })
  expect(reviewLibrary([{ ...a, deleted: true }], [a]).changes[0].direction).toBe('upload')
  expect(reviewLibrary([a], [a]).changes).toEqual([])
})
it('omits all fields outside saved wave names and options from outgoing documents', () => {
  const privateRecord = { ...a, token: 'should never leave device', options: { ...a.options, history: [1, 2] } }
  expect(cloudDocuments([privateRecord])).toEqual([a])
  expect(libraryFingerprint([privateRecord])).toBe(libraryFingerprint([a]))
  expect(libraryFingerprint([a, b])).toBe(libraryFingerprint([b, a]))
})
it('rejects invalid and duplicate cloud responses instead of partially importing them', () => {
  for (const value of [null, {}, [a, null], [a, a], Array(201).fill(a)]) expect(() => validateCloudDocuments(value)).toThrow('datos incompletos')
  expect(validateCloudDocuments([a])).toEqual([a])
})
