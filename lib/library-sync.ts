import { isSavedWave, mergeSavedWaves, SavedWave } from './wave-sessions'

// Only these fields belong to the cloud contract; extra browser data never leaves the device.
export function cloudDocuments(records: SavedWave[]): SavedWave[] {
  return mergeSavedWaves([], records).map(record => ({
    id: record.id, waveId: record.waveId, name: record.name,
    options: { vocals: record.options.vocals, entry: record.options.entry },
    updatedAt: record.updatedAt, deleted: record.deleted,
  }))
}
export function validateCloudDocuments(value: unknown): SavedWave[] {
  if (!Array.isArray(value) || value.length > 200 || !value.every(isSavedWave) || new Set(value.map(item => item.id)).size !== value.length) {
    throw new Error('La biblioteca remota devolvió datos incompletos. Tus waves locales se conservan.')
  }
  return cloudDocuments(value)
}
export const libraryFingerprint = (records: SavedWave[]) => JSON.stringify(cloudDocuments(records).sort((a, b) => a.id.localeCompare(b.id)))
export interface SyncChange { record: SavedWave; direction: 'upload' | 'download' }
export function reviewLibrary(local: SavedWave[], remote: SavedWave[]) {
  // PostgreSQL retains the cloud record on equal active timestamps; deletion wins a tie.
  const merged = mergeSavedWaves(cloudDocuments(remote), cloudDocuments(local))
  const localById = new Map(cloudDocuments(local).map(record => [record.id, record]))
  const cloudById = new Map(cloudDocuments(remote).map(record => [record.id, record]))
  const same = (left: SavedWave | undefined, right: SavedWave) => !!left && libraryFingerprint([left]) === libraryFingerprint([right])
  const changes = merged.flatMap<SyncChange>(record => {
    if (!same(cloudById.get(record.id), record)) return [{ record, direction: 'upload' as const }]
    if (!same(localById.get(record.id), record)) return [{ record, direction: 'download' as const }]
    return []
  })
  return { changes, active: merged.filter(record => !record.deleted).length }
}
