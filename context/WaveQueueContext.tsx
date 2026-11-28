'use client'
import { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode } from 'react'
import { usePlayer } from './PlayerContext'
import { fetchWavePlaylist, fetchRelated } from '@/lib/api'
import { DEFAULT_SESSION, getEditorialWave, sessionKey, SessionOptions } from '@/lib/wave-sessions'
interface QueueValue {
  enterWave: (id: string, force?: boolean, options?: SessionOptions, checkpoint?: { trackId: string; seconds: number }) => Promise<void>
  session: { waveId: string; options: SessionOptions } | null
  cancelWave: () => void
  loadingWaveId: string | null
  error: string | null
  queueWarning: string | null
  extendQueue: () => void
}
const QueueContext = createContext<QueueValue | null>(null)
export function WaveQueueProvider({ children }: { children: ReactNode }) {
  const { state, dispatch, playWave } = usePlayer()
  const latest = useRef(state)
  latest.current = state
  const request = useRef<AbortController | null>(null)
  const related = useRef<AbortController | null>(null)
  const lastAutoExtension = useRef<string | null>(null)
  const generation = useRef(0)
  const [loadingWaveId, setLoadingWaveId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [playlistWarning, setPlaylistWarning] = useState<string | null>(null)
  const [queueWarning, setQueueWarning] = useState<string | null>(null)
  const [session, setSession] = useState<QueueValue['session']>(null)
  const currentSessionKey = useRef<string | null>(null)
  const cancelWave = useCallback(() => {
    generation.current++
    request.current?.abort()
    setLoadingWaveId(null)
    setError(null)
  }, [])
  const enterWave = useCallback(async (id: string, force = false, options: SessionOptions = DEFAULT_SESSION, checkpoint?: { trackId: string; seconds: number }) => {
    const key = sessionKey(id, options)
    if (!force && !checkpoint && currentSessionKey.current === key && latest.current.activeWave?.id === id && latest.current.currentTrack) return
    cancelWave()
    const version = generation.current
    const selection = latest.current.playbackRevision
    const controller = new AbortController()
    request.current = controller
    setLoadingWaveId(id)
    setError(null)
    setQueueWarning(null)
    setPlaylistWarning(null)
    try {
      const result = await fetchWavePlaylist(id, controller.signal, options)
      if (controller.signal.aborted || version !== generation.current || selection !== latest.current.playbackRevision) return
      if (!result.tracks.length) throw new Error('No se encontraron canciones. Reintenta o elige otra wave.')
      currentSessionKey.current = key
      setSession({ waveId: id, options })
      playWave(result.wave, result.tracks, checkpoint)
      if (result.partial) setPlaylistWarning('Solo se pudo cargar parte de esta selección. Puedes escucharla o reintentar más tarde.')
    } catch (error) {
      if (!controller.signal.aborted && version === generation.current) setError(error instanceof Error ? error.message : 'No se pudo cargar la wave.')
    } finally {
      if (version === generation.current) setLoadingWaveId(null)
    }
  }, [cancelWave, playWave])
  const extendQueue = useCallback(async () => {
    const snapshot = latest.current
    const track = snapshot.currentTrack
    if (!track || related.current || (snapshot.activeWave && getEditorialWave(snapshot.activeWave.id))) return
    const controller = new AbortController()
    related.current = controller
    setQueueWarning(null)
    try {
      const { tracks } = await fetchRelated(track.id, controller.signal)
      if (controller.signal.aborted || snapshot.playbackRevision !== latest.current.playbackRevision) return
      const fresh = tracks.filter(t => !latest.current.queue.some(old => old.id === t.id))
      if (fresh.length) dispatch({ type: 'APPEND_QUEUE', payload: fresh })
      else setQueueWarning('No hay canciones nuevas para ampliar esta cola. Puedes elegir otra wave o buscar música.')
    } catch (error) {
      if (!controller.signal.aborted) setQueueWarning(error instanceof Error ? error.message : 'No se pudo ampliar la cola.')
    } finally { if (related.current === controller) related.current = null }
  }, [dispatch])
  useEffect(() => {
    const track = state.currentTrack
    const key = `${state.activeWave?.id}:${track?.id}`
    if (state.activeWave?.id && !getEditorialWave(state.activeWave.id) && track && state.queue.length - state.currentIndex <= 3 && lastAutoExtension.current !== key) {
      lastAutoExtension.current = key
      void extendQueue()
    }
    return () => { related.current?.abort(); related.current = null }
  }, [state.currentTrack, state.activeWave?.id, state.currentIndex, state.queue.length, extendQueue])
  const previousSelection = useRef(state.playbackRevision)
  useEffect(() => {
    if (previousSelection.current !== state.playbackRevision) {
      previousSelection.current = state.playbackRevision
      cancelWave()
    }
  }, [state.playbackRevision, cancelWave])
  useEffect(() => () => { request.current?.abort(); related.current?.abort() }, [])
  return <QueueContext.Provider value={{ enterWave, cancelWave, session, loadingWaveId, error, queueWarning: [playlistWarning, queueWarning].filter(Boolean).join(' ') || null, extendQueue: () => { void extendQueue() } }}>{children}</QueueContext.Provider>
}
export function useWaveQueue() {
  const value = useContext(QueueContext)
  if (!value) throw new Error('WaveQueueProvider no está montado')
  return value
}
