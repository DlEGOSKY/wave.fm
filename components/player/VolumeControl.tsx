// === components/player/VolumeControl.tsx ===
// Control de volumen — slider horizontal con ícono de mute/unmute.

'use client'

import type { CSSProperties } from 'react'
import { usePlayer } from '@/context/PlayerContext'

function IconVolumeFull() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5.5H1v5h2l4 3v-11L3 5.5z" />
      <path d="M11.5 5a4 4 0 0 1 0 6" />
      <path d="M9.5 6.5a2 2 0 0 1 0 3" />
    </svg>
  )
}

function IconVolumeMuted() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5.5H1v5h2l4 3v-11L3 5.5z" />
      <path d="M13 6l-3 4M10 6l3 4" />
    </svg>
  )
}

export default function VolumeControl() {
  const { state, setVolume, setMuted } = usePlayer()
  const { volume, isMuted } = state

  const handleToggleMute = () => {
    setMuted(!isMuted)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    setVolume(val)
    if (val > 0 && isMuted) setMuted(false)
  }

  return (
    <div className="flex items-center gap-2">
      {/* Botón mute */}
      <button
        onClick={handleToggleMute}
        className="text-wave-muted hover:text-wave-text transition-colors flex-shrink-0"
        aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
      >
        {isMuted || volume === 0 ? <IconVolumeMuted /> : <IconVolumeFull />}
      </button>

      {/* Slider de volumen */}
      <div className="relative w-24">
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={isMuted ? 0 : volume}
          onChange={handleVolumeChange}
          className="w-full cursor-pointer appearance-none h-px rounded-full outline-none"
          style={{
            '--range-progress': `${isMuted ? 0 : volume}%`,
            '--range-color': 'var(--wave-secondary)',
          } as CSSProperties}
          aria-label="Volumen"
        />
      </div>
    </div>
  )
}
