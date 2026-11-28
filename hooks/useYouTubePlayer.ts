'use client'
import { useEffect, useRef, useState } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { loadYouTubeSDK } from '@/lib/youtube-sdk'

const VIDEO_ERRORS: Record<number, string> = {
  2: 'El identificador del video no es válido.',
  5: 'YouTube no pudo reproducir este video en el navegador.',
  100: 'Este video fue eliminado o es privado.',
  101: 'El propietario no permite reproducir este video aquí.',
  150: 'El propietario no permite reproducir este video aquí.',
  153: 'YouTube no pudo identificar este sitio. Revisa el origen y la política Referer del despliegue.',
}
export function useYouTubePlayer() {
  const { state, dispatch, registerCommands } = usePlayer()
  const latest = useRef(state)
  latest.current = state
  const player = useRef<YT.Player | null>(null)
  const awaitingStart = useRef(false)
  const [ready, setReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const clearLoadTimer = () => {
    if (loadTimer.current) clearTimeout(loadTimer.current)
    loadTimer.current = null
  }

  const hasTrack = !!state.currentTrack
  useEffect(() => {
    if (!hasTrack) return
    let disposed = false
    let instance: YT.Player | null = null
    let readyTimer: ReturnType<typeof setTimeout> | undefined
    setReady(false)
    const fail = (message: string) => {
      if (!disposed) dispatch({ type: 'PLAYER_ERROR', payload: message })
    }
    registerCommands({
      play: () => player.current?.playVideo?.(),
      pause: () => player.current?.pauseVideo?.(),
      seek: seconds => {
        player.current?.seekTo?.(seconds, true)
        dispatch({ type: 'SET_CURRENT_TIME', payload: seconds })
      },
      retry: () => { if (!player.current?.getPlayerState) setAttempt(n => n + 1) },
    })
    loadYouTubeSDK().then(YT => {
      if (disposed) return
      const host = document.getElementById('yt-player')
      if (!host) return fail('No se encontró el espacio del reproductor.')
      const target = document.createElement('div')
      host.replaceChildren(target)
      readyTimer = setTimeout(() => {
        if (disposed) return
        instance?.destroy()
        player.current = null
        fail('YouTube no respondió a tiempo. Comprueba tu conexión y reintenta.')
      }, 15000)
      instance = new YT.Player(target, {
        height: '100%', width: '100%',
        playerVars: { autoplay: 0, controls: 1, playsinline: 1, rel: 0, origin: window.location.origin },
        events: {
          onReady: event => {
            if (disposed) return
            clearTimeout(readyTimer)
            player.current = event.target
            setReady(true)
          },
          onStateChange: event => {
            if (disposed) return
            const status = event.data
            // loadVideoById may pause/end the previous playback before the new start.
            if (awaitingStart.current && (status === YT.PlayerState.PAUSED || status === YT.PlayerState.ENDED)) return
            // Ignore events from the previous selection until the requested ID is loaded.
            const url = event.target.getVideoUrl?.()
            const id = url ? new URL(url, window.location.origin).searchParams.get('v') : null
            if (id && id !== latest.current.currentTrack?.id) return
            dispatch({ type: 'SET_PLAYING', payload: status === YT.PlayerState.PLAYING })
            dispatch({ type: 'SET_LOADING', payload: status === YT.PlayerState.BUFFERING || (awaitingStart.current && status !== YT.PlayerState.PLAYING) })
            if (status === YT.PlayerState.BUFFERING) {
              clearLoadTimer()
              loadTimer.current = setTimeout(() => {
                awaitingStart.current = false
                dispatch({ type: 'PLAYER_ERROR', payload: 'La conexión de reproducción se interrumpió. Reintenta o elige otro video.' })
              }, 15000)
            }
            if (status === YT.PlayerState.PLAYING) {
              awaitingStart.current = false
              clearLoadTimer()
              dispatch({ type: 'PLAYER_ERROR', payload: null })
              dispatch({ type: 'AUTOPLAY_BLOCKED', payload: false })
              dispatch({ type: 'REQUEST_PLAY', payload: true })
            }
            if (status === YT.PlayerState.PAUSED) {
              clearLoadTimer()
              dispatch({ type: 'REQUEST_PLAY', payload: false })
            }
            if (status === YT.PlayerState.ENDED) {
              clearLoadTimer()
              dispatch({ type: 'TRACK_ENDED' })
            }
          },
          onAutoplayBlocked: () => {
            if (disposed) return
            awaitingStart.current = false
            clearLoadTimer()
            dispatch({ type: 'AUTOPLAY_BLOCKED', payload: true })
          },
          onError: event => {
            awaitingStart.current = false
            clearLoadTimer()
            fail(VIDEO_ERRORS[event.data] ?? 'YouTube no pudo reproducir este video. Reintenta o elige otro.')
          },
        },
      })
    }).catch(error => fail(error instanceof Error ? error.message : 'No se pudo cargar YouTube.'))
    return () => {
      disposed = true
      clearTimeout(readyTimer)
      clearLoadTimer()
      registerCommands(null)
      player.current = null
      instance?.destroy()
    }
  }, [attempt, hasTrack, dispatch, registerCommands])

  useEffect(() => {
    if (!ready || !player.current || !state.currentTrack) return
    const current = player.current
    awaitingStart.current = latest.current.playbackRequested
    dispatch({ type: 'SET_LOADING', payload: true })
    if (latest.current.playbackRequested) current.loadVideoById({ videoId: state.currentTrack.id, startSeconds: latest.current.resumeAt })
    else current.cueVideoById({ videoId: state.currentTrack.id, startSeconds: latest.current.resumeAt })
    clearLoadTimer()
    loadTimer.current = setTimeout(() => {
      awaitingStart.current = false
      dispatch({ type: 'PLAYER_ERROR', payload: 'La reproducción no comenzó a tiempo. Pulsa reintentar o usa los controles de YouTube.' })
    }, 15000)
    return clearLoadTimer
  }, [ready, state.currentTrack, state.playbackRevision, dispatch])

  useEffect(() => {
    if (!ready || !player.current || !state.currentTrack) return
    if (state.playbackRequested) player.current.playVideo()
    else { awaitingStart.current = false; clearLoadTimer(); player.current.pauseVideo() }
  }, [ready, state.playbackRequested, state.currentTrack])
  useEffect(() => {
    if (!ready || !player.current) return
    player.current.setVolume(state.volume)
    if (state.isMuted) player.current.mute()
    else player.current.unMute()
  }, [ready, state.volume, state.isMuted])
  useEffect(() => {
    if (!ready) return
    const interval = setInterval(() => {
      const current = player.current
      if (!current || ![1, 2, 5].includes(current.getPlayerState())) return
      const url = current.getVideoUrl?.()
      const id = url ? new URL(url, window.location.origin).searchParams.get('v') : null
      if (id && id !== latest.current.currentTrack?.id) return
      dispatch({ type: 'SET_CURRENT_TIME', payload: current.getCurrentTime() })
      const duration = current.getDuration()
      if (duration > 0) dispatch({ type: 'SET_DURATION', payload: duration })
    }, 500)
    return () => clearInterval(interval)
  }, [ready, dispatch])
}
