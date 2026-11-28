// === components/player/ColaReproduccion.tsx ===
// Panel lateral con la cola de reproducción actual.
// Se abre desde el botón de cola en WavePlayer.
// Muestra todos los tracks, resalta el activo, permite saltar.

'use client'

import { useRef, useEffect } from 'react'
import Image from 'next/image'
import { useDialogFocus } from '@/hooks/useDialogFocus'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime } from '@/lib/utils'
import BotonFavorito from '@/components/ui/BotonFavorito'
import { Track } from '@/types/wave'

interface ColaReproduccionProps {
  open: boolean
  onClose: () => void
}

export default function ColaReproduccion({ open, onClose }: ColaReproduccionProps) {
  const panelRef = useDialogFocus(open, onClose)
  const { state, playTrack } = usePlayer()
  const { queue, currentTrack, activeWave } = state
  const activoRef = useRef<HTMLButtonElement>(null)

  // Scroll automático al track activo cuando se abre el panel
  useEffect(() => {
    if (open) activoRef.current?.scrollIntoView({ block: 'nearest' })
  }, [open])

  const handleSelectTrack = (track: Track) => {
    playTrack(track)
  }

  const currentIndex = state.currentIndex

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Cola de reproducción"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex flex-col"
            style={{
              width: 'min(340px, 90vw)',
              backgroundColor: '#0C0C12',
              borderLeft: '0.5px solid #1A1A28',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b"
              style={{ borderColor: '#1A1A28' }}>
              <div>
                <p className="text-sm font-semibold text-wave-text">
                  Cola de reproducción
                </p>
                {activeWave && (
                  <p className="text-xs mt-0.5"
                    style={{ color: activeWave.color.primary, opacity: 0.7 }}>
                    {activeWave.name} · {queue.length} tracks
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                aria-label="Cerrar cola"
                className="text-wave-muted hover:text-wave-text transition-colors"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M3 3l12 12M15 3L3 15"/>
                </svg>
              </button>
            </div>

            {/* Lista */}
            <div className="flex-1 overflow-y-auto py-2">
              {queue.length === 0 ? (
                <p className="text-xs text-wave-muted text-center py-12">
                  La cola está vacía.
                </p>
              ) : (
                queue.map((track, i) => {
                  const isActive = track.id === currentTrack?.id
                  const isPast = i < currentIndex

                  return (
                    <div
                      key={`${track.id}-${i}`}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors group"
                      style={{
                        backgroundColor: isActive
                          ? `${activeWave?.color.primary}15`
                          : 'transparent',
                      }}
                    >
                      <button ref={isActive ? activoRef : null} onClick={() => handleSelectTrack(track)} className="flex flex-1 min-w-0 items-center gap-3 text-left" aria-label={`Reproducir ${track.title}`}>
                      {/* Número / indicador */}
                      <div className="w-5 text-center flex-shrink-0">
                        {isActive ? (
                          // Barras animadas para el track activo
                          <div className="flex items-end justify-center gap-px" style={{ height: 14 }}>
                            {[1,1.5,1].map((h, j) => (
                              <div key={j} style={{
                                width: 2, height: `${h * 8}px`,
                                borderRadius: 1,
                                backgroundColor: activeWave?.color.primary ?? '#7C3AED',
                                animationName: 'wavePulse',
                                animationDuration: `${0.6 + j * 0.2}s`,
                                animationTimingFunction: 'ease-in-out',
                                animationIterationCount: 'infinite',
                                animationDirection: j === 1 ? 'alternate' : 'alternate-reverse',
                              }}/>
                            ))}
                          </div>
                        ) : (
                          <span className={`text-[10px] font-mono ${
                            isPast ? 'text-wave-muted opacity-40' : 'text-wave-muted'
                          }`}>
                            {i + 1}
                          </span>
                        )}
                      </div>

                      {/* Thumbnail */}
                      <div className="relative w-9 h-9 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated"
                        style={{ opacity: isPast ? 0.4 : 1 }}>
                        {track.thumbnail && (
                          <Image src={track.thumbnail} alt={track.title}
                            fill className="object-cover" sizes="36px"/>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0" style={{ opacity: isPast ? 0.5 : 1 }}>
                        <p className={`text-xs font-medium truncate ${
                          isActive ? '' : 'text-wave-text'
                        }`} style={isActive ? { color: activeWave?.color.secondary } : {}}>
                          {track.title}
                        </p>
                        <p className="text-[10px] text-wave-muted truncate">
                          {track.channel}
                        </p>
                      </div>

                      </button>
                      {/* Duración + favorito */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {track.duration > 0 && (
                          <span className="text-[10px] text-wave-muted font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                            {formatTime(track.duration)}
                          </span>
                        )}
                        <div onClick={e => e.stopPropagation()}>
                          <BotonFavorito
                            track={track}
                            size="sm"
                            primaryColor={activeWave?.color.primary ?? '#7C3AED'}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer — posición en la cola */}
            {currentIndex >= 0 && (
              <div className="px-5 py-3 border-t text-center"
                style={{ borderColor: '#1A1A28' }}>
                <p className="text-[10px] text-wave-muted">
                  {currentIndex + 1} de {queue.length}
                  {queue.length - currentIndex - 1 > 0 && (
                    <span> · {queue.length - currentIndex - 1} siguientes</span>
                  )}
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}