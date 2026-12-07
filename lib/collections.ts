import { Track } from '@/types/wave'
import { isTrack } from './local-store'
import { getEditorialWave } from './wave-sessions'

export const COLLECTIONS_KEY = 'wavefm:collections:v1'
export const MAX_COLLECTIONS = 20
export const MAX_COLLECTION_TRACKS = 100
export interface TrackCollection {
  id: string
  name: string
  artworkId: string
  tracks: Track[]
  archived: boolean
  updatedAt: number
}
export function isCollection(value: unknown): value is TrackCollection {
  if (!value || typeof value !== 'object') return false
  const c = value as TrackCollection
  return typeof c.id === 'string' && /^[\w-]{1,64}$/.test(c.id) &&
    typeof c.name === 'string' && c.name.trim().length > 0 && c.name.length <= 60 &&
    !!getEditorialWave(c.artworkId) && typeof c.archived === 'boolean' &&
    Number.isSafeInteger(c.updatedAt) && c.updatedAt > 0 &&
    Array.isArray(c.tracks) && c.tracks.length <= MAX_COLLECTION_TRACKS && c.tracks.every(isTrack) &&
    new Set(c.tracks.map(track => track.id)).size === c.tracks.length
}
export type CollectionResult = { ok: true; persisted: boolean; id: string } | { ok: false; message: string }
export interface RemovedCollectionTrack {
  collectionId: string
  track: Track
  index: number
  previousId?: string
  nextId?: string
}
export type RemoveCollectionResult = (Extract<CollectionResult, { ok: true }> & { undo: RemovedCollectionTrack }) | Extract<CollectionResult, { ok: false }>
