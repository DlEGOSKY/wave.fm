'use client'
import { useCallback, useEffect, useRef } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { isPersonalSession, PersonalSession, PERSONAL_SESSION_KEY } from '@/lib/personal-session'
import { readList, useLocalList, writeList } from '@/lib/local-store'

export function usePersonalSession() { return useLocalList(PERSONAL_SESSION_KEY, isPersonalSession)[0][0] }
export function usePersonalSessionRecorder() {
  const { state } = usePlayer()
  const snapshot = useRef<PersonalSession | null>(null)
  const confirmedRevision = useRef(-1)
  const recordedAt = useRef(0)
  const flush = useCallback(() => {
    const value = snapshot.current
    if (!value || !isPersonalSession(value)) return
    const existing = readList(PERSONAL_SESSION_KEY, isPersonalSession)[0]
    // The saved time reflects confirmed activity, not a background timer tick.
    if (existing && existing.updatedAt >= value.updatedAt) return
    writeList(PERSONAL_SESSION_KEY, [value])
  }, [])
  useEffect(() => {
    if (snapshot.current && (state.activeWave || snapshot.current.trackId !== state.currentTrack?.id || confirmedRevision.current !== state.playbackRevision)) {
      flush(); snapshot.current = null
    }
    if (!state.activeWave && state.isPlaying) confirmedRevision.current = state.playbackRevision
    if (!state.activeWave && state.currentTrack && state.currentTime > 0 && confirmedRevision.current === state.playbackRevision) {
      recordedAt.current = Math.max(Date.now(), recordedAt.current + 1)
      snapshot.current = { id: 'latest', queue: state.queue, trackId: state.currentTrack.id, seconds: state.currentTime, updatedAt: recordedAt.current }
      if (!state.isPlaying) flush()
    }
  }, [state.activeWave, state.currentTrack, state.currentTime, state.queue, state.isPlaying, state.playbackRevision, flush])
  useEffect(() => {
    const interval = setInterval(flush, 5000)
    const onHidden = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onHidden)
    return () => { clearInterval(interval); window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', onHidden); flush() }
  }, [flush])
}
