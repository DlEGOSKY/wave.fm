// === components/layout/MiniPlayer.tsx ===
// ACTUALIZADO — layout responsive para mobile

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime } from '@/lib/utils'
import BotonFavorito from '@/components/ui/BotonFavorito'

function IconPrev() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M2 3h2v10H2z M13 3v10L5 8z"/>
    </svg>
  )
}
function IconNext() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
      <path d="M12 3h2v10h-2z M3 3l8 5-8 5z"/>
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
export default function MiniPlayer() {
  const { state, togglePlay, nextTrack, prevTrack } = usePlayer()
  const { currentTrack: track, isPlaying, currentTime, duration, activeWave } = state
  if (!track) return null
  return <div className="mini-player">
    <Link className="mini-info" href={activeWave ? `/wave/${activeWave.id}` : '/'} aria-label={`Abrir reproductor: ${track.title}`}>
      {track.thumbnail && <div className="relative w-9 h-9 flex-shrink-0 rounded-md overflow-hidden"><Image src={track.thumbnail} alt="" fill sizes="36px" className="object-cover" /></div>}
      <div className="min-w-0"><p className="text-xs text-wave-text truncate">{track.title}</p><p className="text-[10px] text-wave-muted truncate">{track.channel}</p></div>
    </Link>
    <div className="mini-controls"><button onClick={prevTrack} aria-label="Anterior"><IconPrev /></button><button onClick={togglePlay} aria-label={isPlaying ? 'Pausar' : 'Reproducir'} className="mini-play">{isPlaying ? <IconPause /> : <IconPlay />}</button><button onClick={nextTrack} aria-label="Siguiente"><IconNext /></button></div>
    <span className="mini-time">{formatTime(currentTime)} / {duration ? formatTime(duration) : '—:—'}</span>
    <BotonFavorito track={track} size="sm" primaryColor={activeWave?.color.secondary ?? '#C4B5FD'} />
  </div>
}
