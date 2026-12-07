'use client'
import { useCallback } from 'react'
import { readList, useLocalList, writeList } from '@/lib/local-store'
import { isSavedWave, mergeSavedWaves, SavedWave, SessionOptions, sessionKey } from '@/lib/wave-sessions'
export const SAVED_WAVES_KEY = 'wavefm:saved-waves:v1'
export function useSavedWaves() {
  const [records, update] = useLocalList(SAVED_WAVES_KEY, isSavedWave)
  const save = useCallback((waveId: string, name: string, options: SessionOptions) => {
    return update(current => {
      const updatedAt = Math.max(Date.now(), ...current.map(record => record.updatedAt + 1))
      const record: SavedWave = { id: sessionKey(waveId, options), waveId, name: name.trim().slice(0, 80), options, updatedAt, deleted: false }
      return isSavedWave(record) ? mergeSavedWaves(current, [record]) : current
    })
  }, [update])
  const remove = useCallback((id: string) => update(current => current.map(record => record.id === id ? { ...record, deleted: true, updatedAt: Math.max(Date.now(), record.updatedAt + 1) } : record)), [update])
  return { saved: records.filter(record => !record.deleted), save, remove }
}
export function mergeCloudLibrary(remote: SavedWave[]) {
  const merged = mergeSavedWaves(remote, readList(SAVED_WAVES_KEY, isSavedWave))
  return { records: merged, persisted: writeList(SAVED_WAVES_KEY, merged) }
}
