import { Track } from '@/types/wave'
import { isTrack } from './local-store'

export const PERSONAL_SESSION_KEY = 'wavefm:personal-session:v1'
export const MAX_PERSONAL_QUEUE = 500
export interface PersonalSession {
  id: 'latest'
  queue: Track[]
  trackId: string
  seconds: number
  updatedAt: number
}
export function isPersonalSession(value: unknown): value is PersonalSession {
  if (!value || typeof value !== 'object') return false
  const session = value as PersonalSession
  return session.id === 'latest' && Array.isArray(session.queue) && session.queue.length > 0 && session.queue.length <= MAX_PERSONAL_QUEUE &&
    session.queue.every(track => isTrack(track) && track.title.length <= 300 && track.channel.length <= 200 && track.thumbnail.length <= 500) &&
    new Set(session.queue.map(track => track.id)).size === session.queue.length &&
    typeof session.trackId === 'string' && session.queue.some(track => track.id === session.trackId) &&
    Number.isFinite(session.seconds) && session.seconds >= 0 && session.seconds <= 604800 &&
    Number.isSafeInteger(session.updatedAt) && session.updatedAt > 0
}
