'use client'
import { useEffect, useRef } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { MoodEntry } from '@/types/wave'
import { readList, writeList, isMoodEntry } from '@/lib/local-store'
import { isHistorialEntry } from './useHistorial'
export function useListeningRecorder() {
  const { state } = usePlayer()
  const session = useRef<MoodEntry | null>(null)
  const recordedRevision = useRef(-1)
  useEffect(() => {
    if (!state.isPlaying || !state.currentTrack) return
    const waveId = state.activeWave?.id ?? null
    if (!waveId) session.current = null
    else if (session.current?.waveId !== waveId) session.current = { waveId, timestamp: Date.now(), duration: 0, tracksPlayed: 0 }
    if (recordedRevision.current !== state.playbackRevision) {
      recordedRevision.current = state.playbackRevision
      if (session.current) session.current.tracksPlayed++
      const track = state.currentTrack
      const history = readList('wavefm:historial', isHistorialEntry)
      writeList('wavefm:historial', [{ track, waveId, timestamp: Date.now() }, ...history.filter(e => e.track.id !== track.id)].slice(0, 100))
    }
    if (!waveId) return
    let last = performance.now()
    const save = () => {
      const now = performance.now()
      // Count only provider-confirmed PLAYING, never wall time spent paused or suspended.
      const elapsed = Math.max(0, Math.min((now - last) / 1000, 2))
      last = now
      const entry = session.current
      if (!entry || elapsed === 0) return
      entry.duration += elapsed
      const history = readList('wavefm:mood-history', isMoodEntry)
      writeList('wavefm:mood-history', [{ ...entry }, ...history.filter(e => e.timestamp !== entry.timestamp)].slice(0, 500))
    }
    const timer = setInterval(save, 1000)
    const onPageHide = () => save()
    window.addEventListener('pagehide', onPageHide)
    return () => { clearInterval(timer); window.removeEventListener('pagehide', onPageHide); save() }
  }, [state.isPlaying, state.currentTrack, state.activeWave, state.playbackRevision])
}
