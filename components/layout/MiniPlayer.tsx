// === components/layout/MiniPlayer.tsx ===
// Mini-player visible en todas las páginas excepto /wave/:id.
// Muestra el track actual, controles básicos y barra de progreso.
// Al hacer click en el nombre o thumbnail navega al player completo.

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime, truncate } from '@/lib/utils'
import BotonFavorito from '@/components/ui/BotonFavorito'

// Íconos SVG de los controles
function IconPrev() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 3h1.5l5 4-5 4H2V3zm5.5 0h1.5l5 4-5 4H7.5V3z" />
    </svg>
  )
}

function IconNext() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M14 3h-1.5l-5 4 5 4H14V3zm-5.5 0H7l-5 4 5 4H8.5V3z" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M4 2.5l10 5.5-10 5.5V2.5z" />
    </svg>
  )
}

function IconPause() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <rect x="3" y="2" width="3.5" height="12" rx="1" />
      <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
    </svg>
  )
}

function IconVolume() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5.5H1v5h2l4 3v-11L3 5.5z" />
      <path d="M11.5 5a4 4 0 0 1 0 6M9 6.5a2 2 0 0 1 0 3" />
    </svg>
  )
}

export default function MiniPlayer() {
  const { state, togglePlay, nextTrack, prevTrack } = usePlayer()
  const { currentTrack, isPlaying, currentTime, duration, activeWave, volume } = state

  if (!currentTrack) return null

  // Porcentaje de progreso para la barra
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div
      className="flex items-center gap-4 h-16 px-5 border-t border-wave-border flex-shrink-0"
      style={{ backgroundColor: 'var(--wave-bg)', opacity: 0.97 }}
    >
      {/* Thumbnail + info — clickeable, navega al player */}
      <Link
        href={activeWave ? `/wave/${activeWave.id}` : '/'}
        className="flex items-center gap-3 min-w-0 w-52 hover:opacity-80 transition-opacity"
      >
        <div className="relative w-10 h-10 flex-shrink-0 rounded-md overflow-hidden bg-wave-surface">
          {currentTrack.thumbnail && (
            <Image
              src={currentTrack.thumbnail}
              alt={currentTrack.title}
              fill
              className="object-cover"
              sizes="40px"
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-wave-text truncate">
            {truncate(currentTrack.title, 40)}
          </p>
          <p className="text-[11px] text-wave-muted truncate">
            {currentTrack.channel}
            {activeWave && (
              <span style={{ color: 'var(--wave-primary)' }}>
                {' '}· {activeWave.name}
              </span>
            )}
          </p>
        </div>
      </Link>

      {/* Controles de reproducción */}
      <div className="flex items-center gap-3 mx-auto">
        <button
          onClick={prevTrack}
          className="w-8 h-8 flex items-center justify-center text-wave-muted hover:text-wave-text transition-colors rounded-full"
          aria-label="Track anterior"
        >
          <IconPrev />
        </button>

        <button
          onClick={togglePlay}
          className="w-9 h-9 flex items-center justify-center rounded-full text-white transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--wave-primary)' }}
          aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
        >
          {isPlaying ? <IconPause /> : <IconPlay />}
        </button>

        <button
          onClick={nextTrack}
          className="w-8 h-8 flex items-center justify-center text-wave-muted hover:text-wave-text transition-colors rounded-full"
          aria-label="Siguiente track"
        >
          <IconNext />
        </button>
      </div>

      {/* Favorito */}
      {currentTrack && (
        <BotonFavorito
          track={currentTrack}
          size="sm"
          primaryColor={activeWave?.color.primary ?? '#7C3AED'}
        />
      )}

      {/* Barra de progreso + tiempos */}
      <div className="flex items-center gap-3 w-52">
        <span className="text-[10px] text-wave-muted font-mono w-8 text-right">
          {formatTime(currentTime)}
        </span>
        <div className="flex-1 h-0.5 bg-wave-border rounded-full relative">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${progress}%`,
              backgroundColor: 'var(--wave-primary)',
            }}
          />
        </div>
        <span className="text-[10px] text-wave-muted font-mono w-8">
          {formatTime(duration)}
        </span>
      </div>

      {/* Control de volumen */}
      <div className="flex items-center gap-2 ml-2">
        <span className="text-wave-muted">
          <IconVolume />
        </span>
        <div
          className="w-16 h-0.5 rounded-full relative cursor-pointer"
          style={{ backgroundColor: 'var(--wave-border)' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${volume}%`,
              backgroundColor: 'var(--wave-muted)',
            }}
          />
        </div>
      </div>
    </div>
  )
}