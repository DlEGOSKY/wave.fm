// === hooks/useYouTubePlayer.ts ===
// ACTUALIZADO — registra seekTo en el contexto en lugar de devolverlo,
// y agrega polling de duración los primeros 5 segundos para videos
// que reportan duración incorrecta al inicio.

'use client'

import { useEffect, useRef, useCallback } from 'react'
import { usePlayer } from '@/context/PlayerContext'

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void
    YT: typeof YT
  }
}

export function useYouTubePlayer() {
  const playerRef = useRef<YT.Player | null>(null)
  const isReadyRef = useRef(false)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const durationPollRef = useRef<NodeJS.Timeout | null>(null)
  const { state, dispatch, registerSeek } = usePlayer()

  const stopProgressTracking = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
      progressIntervalRef.current = null
    }
  }, [])

  const stopDurationPoll = useCallback(() => {
    if (durationPollRef.current) {
      clearInterval(durationPollRef.current)
      durationPollRef.current = null
    }
  }, [])

  // Polling de duración — corre los primeros 5s para capturar
  // cuando YouTube actualiza la duración real del video
  const startDurationPoll = useCallback(() => {
    stopDurationPoll()
    let attempts = 0
    durationPollRef.current = setInterval(() => {
      attempts++
      const dur = typeof playerRef.current?.getDuration === 'function'
        ? playerRef.current.getDuration()
        : 0
      if (dur > 0) {
        dispatch({ type: 'SET_DURATION', payload: dur })
      }
      if (attempts >= 5) stopDurationPoll()
    }, 1000)
  }, [dispatch, stopDurationPoll])

  const startProgressTracking = useCallback(() => {
    if (progressIntervalRef.current) return
    progressIntervalRef.current = setInterval(() => {
      const time = typeof playerRef.current?.getCurrentTime === 'function'
        ? playerRef.current.getCurrentTime()
        : 0
      dispatch({ type: 'SET_CURRENT_TIME', payload: time })
    }, 1000)
  }, [dispatch])

  const handleStateChange = useCallback(
    (ytState: number) => {
      switch (ytState) {
        case window.YT?.PlayerState?.PLAYING: {
          dispatch({ type: 'SET_PLAYING', payload: true })
          dispatch({ type: 'SET_LOADING', payload: false })
          // Duración inicial — el polling la corrige si está mal
          const dur = typeof playerRef.current?.getDuration === 'function'
            ? playerRef.current.getDuration()
            : 0
          if (dur > 0) dispatch({ type: 'SET_DURATION', payload: dur })
          startProgressTracking()
          startDurationPoll()
          break
        }
        case window.YT?.PlayerState?.PAUSED:
          dispatch({ type: 'SET_PLAYING', payload: false })
          stopProgressTracking()
          stopDurationPoll()
          break

        case window.YT?.PlayerState?.BUFFERING:
          dispatch({ type: 'SET_LOADING', payload: true })
          break

        case window.YT?.PlayerState?.ENDED:
          dispatch({ type: 'SET_PLAYING', payload: false })
          stopProgressTracking()
          stopDurationPoll()
          // Pequeño delay para que el estado se asiente antes de avanzar
          setTimeout(() => dispatch({ type: 'NEXT_TRACK' }), 300)
          break

        case window.YT?.PlayerState?.UNSTARTED:
          dispatch({ type: 'SET_LOADING', payload: true })
          break
      }
    },
    [dispatch, startProgressTracking, stopProgressTracking, startDurationPoll, stopDurationPoll]
  )

  const initPlayer = useCallback(() => {
    if (playerRef.current || !window.YT?.Player) return

    playerRef.current = new window.YT.Player('yt-player', {
      height: '1',
      width: '1',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
      },
      events: {
        onReady: () => {
          isReadyRef.current = true
          playerRef.current?.setVolume(state.volume)
          // Registra seekTo en el contexto — disponible para ProgressBar
          registerSeek((seconds: number) => {
            if (typeof playerRef.current?.seekTo === 'function') {
              playerRef.current.seekTo(seconds, true)
            }
          })
        },
        onStateChange: (event: YT.OnStateChangeEvent) => {
          handleStateChange(event.data)
        },
        onError: (event: YT.OnErrorEvent) => {
          console.error('YouTube player error:', event.data)
          dispatch({ type: 'SET_LOADING', payload: false })
          dispatch({ type: 'SET_PLAYING', payload: false })
          stopProgressTracking()
          stopDurationPoll()
          setTimeout(() => dispatch({ type: 'NEXT_TRACK' }), 1500)
        },
      },
    })
  }, [state.volume, dispatch, handleStateChange, stopProgressTracking, stopDurationPoll, registerSeek])

  useEffect(() => {
    if (window.YT?.Player) {
      initPlayer()
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.()
        initPlayer()
      }
    }
    return () => {
      stopProgressTracking()
      stopDurationPoll()
    }
  }, [initPlayer, stopProgressTracking, stopDurationPoll])

  useEffect(() => {
    if (!isReadyRef.current || !playerRef.current || !state.currentTrack) return
    dispatch({ type: 'SET_LOADING', payload: true })
    dispatch({ type: 'SET_CURRENT_TIME', payload: 0 })
    dispatch({ type: 'SET_DURATION', payload: 0 })
    playerRef.current.loadVideoById({ videoId: state.currentTrack.id, startSeconds: 0 })
  }, [state.currentTrack?.id, dispatch])

  useEffect(() => {
    if (!isReadyRef.current || !playerRef.current) return
    if (state.isPlaying) {
      playerRef.current.playVideo()
    } else {
      playerRef.current.pauseVideo()
    }
  }, [state.isPlaying])

  useEffect(() => {
    if (!isReadyRef.current || !playerRef.current) return
    playerRef.current.setVolume(state.volume)
  }, [state.volume])

  useEffect(() => {
    if (!isReadyRef.current || !playerRef.current) return
    if (state.isMuted) {
      playerRef.current.mute()
    } else {
      playerRef.current.unMute()
    }
  }, [state.isMuted])
}