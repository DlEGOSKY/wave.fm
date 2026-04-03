// === components/layout/MiniPlayer.tsx ===
// ACTUALIZADO — layout responsive para mobile

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime, truncate } from '@/lib/utils'
import BotonFavorito from '@/components/ui/BotonFavorito'

function IconPrev() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 3h1.5l5 4-5 4H2V3zm5.5 0H9l5 4-5 4H7.5V3z"/>
    </svg>
  )
}
function IconNext() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M14 3h-1.5l-5 4 5 4H14V3zm-5.5 0H7l-5 4 5 4H8.5V3z"/>
    </svg>
  )
}
function IconPlay() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M4 2.5l10 5.5-10 5.5V2.5z"/>
    </svg>
  )
}
function IconPause() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <rect x="3" y="2" width="3.5" height="12" rx="1"/>
      <rect x="9.5" y="2" width="3.5" height="12" rx="1"/>
    </svg>
  )
}
function IconVolume() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5.5H1v5h2l4 3v-11L3 5.5z"/>
      <path d="M11.5 5a4 4 0 0 1 0 6M9 6.5a2 2 0 0 1 0 3"/>
    </svg>
  )
}

export default function MiniPlayer() {
  const { state, togglePlay, nextTrack, prevTrack } = usePlayer()
  const { currentTrack, isPlaying, currentTime, duration, activeWave, volume } = state

  if (!currentTrack) return null

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div
      className="flex items-center gap-2 sm:gap-4 h-16 px-3 sm:px-5 border-t border-wave-border flex-shrink-0"
      style={{ backgroundColor: activeWave?.color.bg ?? '#060608' }}
    >
      {/* Thumbnail + info */}
      <Link
        href={activeWave ? `/wave/${activeWave.id}` : '/'}
        className="flex items-center gap-2 sm:gap-3 min-w-0 hover:opacity-80 transition-opacity"
        style={{ width: 'clamp(120px, 30%, 200px)' }}
      >
        <div className="relative w-9 h-9 flex-shrink-0 rounded-md overflow-hidden bg-wave-surface">
          {currentTrack.thumbnail && (
            <Image src={currentTrack.thumbnail} alt={currentTrack.title}
              fill className="object-cover" sizes="36px"/>
          )}
        </div>
        <div className="min-w-0 hidden xs:block">
          <p className="text-xs font-medium text-wave-text truncate">
            {truncate(currentTrack.title, 32)}
          </p>
          <p className="text-[10px] text-wave-muted truncate">
            {currentTrack.channel}
            {activeWave && (
              <span style={{ color: activeWave.color.primary }}> · {activeWave.name}</span>
            )}
          </p>
        </div>
      </Link>

      {/* Controles — centrados */}
      <div className="flex items-center gap-2 sm:gap-3 mx-auto">
        <button onClick={prevTrack}
          className="w-7 h-7 flex items-center justify-center text-wave-muted hover:text-wave-text transition-colors"
          aria-label="Anterior">
          <IconPrev/>
        </button>
        <button
          onClick={togglePlay}
          className="w-8 h-8 flex items-center justify-center rounded-full text-white transition-transform active:scale-95"
          style={{ backgroundColor: activeWave?.color.primary ?? '#7C3AED' }}
          aria-label={isPlaying ? 'Pausar' : 'Reproducir'}>
          {isPlaying ? <IconPause/> : <IconPlay/>}
        </button>
        <button onClick={nextTrack}
          className="w-7 h-7 flex items-center justify-center text-wave-muted hover:text-wave-text transition-colors"
          aria-label="Siguiente">
          <IconNext/>
        </button>
      </div>

      {/* Favorito */}
      <BotonFavorito
        track={currentTrack}
        size="sm"
        primaryColor={activeWave?.color.primary ?? '#7C3AED'}
      />

      {/* Progreso + tiempo — oculto en mobile pequeño */}
      <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[220px]">
        <span className="text-[9px] text-wave-muted font-mono w-8 text-right flex-shrink-0">
          {formatTime(currentTime)}
        </span>
        <div className="flex-1 h-0.5 bg-wave-border rounded-full relative">
          <div className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${progress}%`, backgroundColor: activeWave?.color.primary ?? '#7C3AED' }}/>
        </div>
        <span className="text-[9px] text-wave-muted font-mono w-8 flex-shrink-0">
          {formatTime(duration)}
        </span>
      </div>

      {/* Volumen — solo desktop */}
      <div className="hidden md:flex items-center gap-2 ml-1">
        <span className="text-wave-muted"><IconVolume/></span>
        <div className="w-16 h-0.5 rounded-full bg-wave-border relative">
          <div className="h-full rounded-full"
            style={{ width: `${volume}%`, backgroundColor: '#40405A' }}/>
        </div>
      </div>
    </div>
  )
}