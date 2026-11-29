'use client'
import { useCallback } from 'react'
import { isTrack, readList, useLocalList, writeList } from '@/lib/local-store'
import { COLLECTIONS_KEY, CollectionResult, isCollection, MAX_COLLECTIONS, MAX_COLLECTION_TRACKS, TrackCollection } from '@/lib/collections'
import { Track } from '@/types/wave'
import { copyImportedCollections } from '@/lib/collection-backup'

export function useCollections() {
  const [records] = useLocalList(COLLECTIONS_KEY, isCollection)
  const importCollections = useCallback((incoming: TrackCollection[]): CollectionResult => {
    try {
      const next = copyImportedCollections(readList(COLLECTIONS_KEY, isCollection), incoming)
      return { ok: true, id: next[0].id, persisted: writeList(COLLECTIONS_KEY, next) }
    } catch (error) { return { ok: false, message: error instanceof Error ? error.message : 'No se pudo importar la copia.' } }
  }, [])
  const create = useCallback((name: string, artworkId: string, tracks: Track[] = []): CollectionResult => {
    const current = readList(COLLECTIONS_KEY, isCollection)
    if (current.length >= MAX_COLLECTIONS) return { ok: false, message: 'Puedes guardar hasta 20 colecciones, incluidas las archivadas.' }
    if (current.some(item => item.name.toLocaleLowerCase('es') === name.trim().toLocaleLowerCase('es'))) return { ok: false, message: 'Ya tienes una colección con ese nombre.' }
    if (tracks.length > MAX_COLLECTION_TRACKS || !tracks.every(isTrack)) return { ok: false, message: 'Puedes guardar hasta 100 videos válidos por colección.' }
    const record: TrackCollection = { id: crypto.randomUUID(), name: name.trim(), artworkId, tracks: [...new Map(tracks.map(track => [track.id, track])).values()], archived: false, updatedAt: Date.now() }
    if (!isCollection(record)) return { ok: false, message: 'Elige una portada y un nombre de 1 a 60 caracteres.' }
    return { ok: true, id: record.id, persisted: writeList(COLLECTIONS_KEY, [record, ...current]) }
  }, [])
  const change = useCallback((id: string, edit: (record: TrackCollection, all: TrackCollection[]) => TrackCollection | string): CollectionResult => {
    const current = readList(COLLECTIONS_KEY, isCollection)
    const old = current.find(item => item.id === id)
    if (!old) return { ok: false, message: 'La colección ya no está disponible. Vuelve a elegirla.' }
    const next = edit(old, current)
    if (typeof next === 'string') return { ok: false, message: next }
    if (!isCollection(next)) return { ok: false, message: 'No se pudo guardar el cambio. Revisa los datos.' }
    const updated = { ...next, updatedAt: Math.max(Date.now(), old.updatedAt + 1) }
    return { ok: true, id, persisted: writeList(COLLECTIONS_KEY, current.map(item => item.id === id ? updated : item)) }
  }, [])
  const rename = useCallback((id: string, name: string, artworkId: string) => change(id, (record, all) => {
    if (all.some(item => item.id !== id && item.name.toLocaleLowerCase('es') === name.trim().toLocaleLowerCase('es'))) return 'Ya tienes una colección con ese nombre.'
    return { ...record, name: name.trim(), artworkId }
  }), [change])
  const archive = useCallback((id: string, archived: boolean) => change(id, record => ({ ...record, archived })), [change])
  const addTracks = useCallback((id: string, tracks: Track[]) => change(id, record => {
    if (record.archived) return 'Restaura la colección antes de añadir videos.'
    if (!tracks.length || !tracks.every(isTrack)) return 'Elige al menos un video válido.'
    const combined = [...new Map([...record.tracks, ...tracks].map(track => [track.id, track])).values()]
    if (combined.length > MAX_COLLECTION_TRACKS) return 'Una colección admite hasta 100 videos. Quita alguno antes de añadir más.'
    return { ...record, tracks: combined }
  }), [change])
  const removeTrack = useCallback((id: string, trackId: string) => change(id, record => ({ ...record, tracks: record.tracks.filter(track => track.id !== trackId) })), [change])
  const moveTrack = useCallback((id: string, trackId: string, direction: -1 | 1) => change(id, record => {
    const from = record.tracks.findIndex(track => track.id === trackId)
    const to = from + direction
    if (from < 0 || to < 0 || to >= record.tracks.length) return 'El video ya está en ese extremo de la colección.'
    const tracks = [...record.tracks]
    tracks.splice(to, 0, tracks.splice(from, 1)[0])
    return { ...record, tracks }
  }), [change])
  return { collections: records.filter(item => !item.archived), archived: records.filter(item => item.archived), create, rename, archive, addTracks, removeTrack, moveTrack, importCollections }
}
