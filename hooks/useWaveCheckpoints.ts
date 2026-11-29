'use client'
import { useCallback, useEffect, useRef } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { useWaveQueue } from '@/context/WaveQueueContext'
import { isCheckpoint, sessionKey, WaveCheckpoint } from '@/lib/wave-sessions'
import { readList, useLocalList, writeList } from '@/lib/local-store'
export const CHECKPOINTS_KEY = 'wavefm:checkpoints:v1'
export function useWaveCheckpoints() { return useLocalList(CHECKPOINTS_KEY, isCheckpoint)[0] }
export function useCheckpointRecorder() {
  const { state } = usePlayer()
  const { session } = useWaveQueue()
  const snapshot = useRef<WaveCheckpoint | null>(null)
  const confirmedRevision = useRef(-1)
  const recordedAt = useRef(0)
  const flush = useCallback(() => {
    const value = snapshot.current
    if (!value) return
    const key = sessionKey(value.waveId, value.options)
    const current = readList(CHECKPOINTS_KEY, isCheckpoint)
    const existing = current.find(old => sessionKey(old.waveId, old.options) === key)
    if (existing && existing.updatedAt >= value.updatedAt) return
    writeList(CHECKPOINTS_KEY, [{ ...value }, ...current.filter(old => sessionKey(old.waveId, old.options) !== key)].slice(0, 30))
  }, [])
  useEffect(() => {
    if (snapshot.current && (snapshot.current.trackId !== state.currentTrack?.id || snapshot.current.waveId !== state.activeWave?.id)) {
      flush()
      snapshot.current = null
    }
    if (state.isPlaying) confirmedRevision.current = state.playbackRevision
    if (session && state.activeWave?.id === session.waveId && state.currentTrack && state.currentTime > 0 && confirmedRevision.current === state.playbackRevision) {
      recordedAt.current = Math.max(Date.now(), recordedAt.current + 1)
      snapshot.current = { waveId: session.waveId, options: session.options, trackId: state.currentTrack.id, seconds: state.currentTime, updatedAt: recordedAt.current }
      if (!state.isPlaying) flush()
    }
  }, [state.currentTime, state.isPlaying, state.currentTrack, state.activeWave, state.playbackRevision, session, flush])
  useEffect(() => {
    const interval = setInterval(flush, 5000)
    const onHidden = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onHidden)
    return () => { clearInterval(interval); window.removeEventListener('pagehide', flush); document.removeEventListener('visibilitychange', onHidden); flush() }
  }, [flush])
}
