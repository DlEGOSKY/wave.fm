// === components/player/PlayerControls.tsx ===
// ACTUALIZADO — agrega botones Shuffle y Repeat

'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'

function IconPrev() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <path d="M4 4h2v12H4z M16 4v12l-9-6z"/>
    </svg>
  )
}
function IconNext() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <path d="M14 4h2v12h-2z M4 4l9 6-9 6z"/>
    </svg>
  )
}
function IconPlay() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 3.5l16 8.5-16 8.5V3.5z"/>
    </svg>
  )
}
function IconPause() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="3" width="5" height="18" rx="2"/>
      <rect x="15" y="3" width="5" height="18" rx="2"/>
    </svg>
  )
}
function IconShuffle() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4h2.5a4 4 0 0 1 3.5 2"/>
      <path d="M2 12h2.5a4 4 0 0 0 3.5-2"/>
      <path d="M10 3l2 1-2 1M10 11l2 1-2 1"/>
      <path d="M12 4a4 4 0 0 1 0 8"/>
    </svg>
  )
}
function IconRepeatNone() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5h8a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5"/>
      <path d="M5 9l-2 2 2 2"/>
      <path d="M11 3l2 2-2 2"/>
    </svg>
  )
}
function IconRepeatOne() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5h8a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H5"/>
      <path d="M5 9l-2 2 2 2"/>
      <path d="M11 3l2 2-2 2"/>
      <text x="7.5" y="9.5" textAnchor="middle" fontSize="5" fill="currentColor" stroke="none"
        fontWeight="bold">1</text>
    </svg>
  )
}

interface PlayerControlsProps {
  size?: 'sm' | 'md' | 'lg'
}

export default function PlayerControls({ size = 'lg' }: PlayerControlsProps) {
  const { state, togglePlay, nextTrack, prevTrack, toggleShuffle, toggleRepeat } = usePlayer()
  const { isPlaying, currentTrack, activeWave, isShuffle, repeatMode } = state

  const btnSize = size === 'lg' ? 64 : size === 'md' ? 48 : 36
  const primary = activeWave?.color.primary ?? '#7C3AED'

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Fila principal: prev, play, next */}
      <div className="flex items-center gap-8">
        <motion.button
          onClick={prevTrack}
          disabled={!currentTrack}
          className="disabled:opacity-20 disabled:cursor-not-allowed"
          style={{ color: primary, opacity: currentTrack ? 0.6 : 0.2 }}
          whileHover={{ opacity: 1 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Track anterior"
        >
          <IconPrev/>
        </motion.button>

        <motion.button
          onClick={togglePlay}
          disabled={!currentTrack}
          className="flex items-center justify-center rounded-full text-white disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            width: btnSize, height: btnSize,
            backgroundColor: primary,
            boxShadow: `0 4px 24px ${primary}50`,
          }}
          whileTap={{ scale: 0.93 }}
          whileHover={{ scale: 1.05 }}
          aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={isPlaying ? 'pause' : 'play'}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.1 }}
            >
              {isPlaying ? <IconPause/> : <IconPlay/>}
            </motion.div>
          </AnimatePresence>
        </motion.button>

        <motion.button
          onClick={nextTrack}
          disabled={!currentTrack}
          className="disabled:opacity-20 disabled:cursor-not-allowed"
          style={{ color: primary, opacity: currentTrack ? 0.6 : 0.2 }}
          whileHover={{ opacity: 1 }}
          whileTap={{ scale: 0.9 }}
          aria-label="Siguiente track"
        >
          <IconNext/>
        </motion.button>
      </div>

      {/* Fila secundaria: shuffle y repeat */}
      <div className="flex items-center gap-6">
        {/* Shuffle */}
        <motion.button
          onClick={toggleShuffle}
          whileTap={{ scale: 0.9 }}
          className="relative flex items-center justify-center transition-opacity"
          style={{
            color: isShuffle ? primary : primary,
            opacity: isShuffle ? 1 : 0.35,
          }}
          aria-pressed={isShuffle}
          aria-label={isShuffle ? 'Desactivar shuffle' : 'Activar shuffle'}
        >
          <IconShuffle/>
          {/* Punto indicador cuando está activo */}
          {isShuffle && (
            <span
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
              style={{ backgroundColor: primary }}
            />
          )}
        </motion.button>

        {/* Repeat */}
        <motion.button
          onClick={toggleRepeat}
          whileTap={{ scale: 0.9 }}
          className="relative flex items-center justify-center transition-opacity"
          style={{
            color: repeatMode !== 'none' ? primary : primary,
            opacity: repeatMode !== 'none' ? 1 : 0.35,
          }}
          aria-pressed={repeatMode !== 'none'}
          aria-label={
            repeatMode === 'none' ? 'Activar repetición' :
            repeatMode === 'all'  ? 'Repetir una canción' :
            'Desactivar repetición'
          }
        >
          {repeatMode === 'one' ? <IconRepeatOne/> : <IconRepeatNone/>}
          {repeatMode !== 'none' && (
            <span
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
              style={{ backgroundColor: primary }}
            />
          )}
        </motion.button>
      </div>
    </div>
  )
}