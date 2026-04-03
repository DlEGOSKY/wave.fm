// === components/player/PlayerControls.tsx ===
// ACTUALIZADO — botones con mejor tamaño y feedback visual.

'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'

function IconPrev() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <path d="M3 4h2l5.5 6L5 16H3V4zm5.5 0H10l5.5 6L10 16H8.5V4z" />
    </svg>
  )
}

function IconNext() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <path d="M17 4h-2l-5.5 6L15 16h2V4zm-5.5 0H10L4.5 10 10 16h1.5V4z" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 3.5l16 8.5-16 8.5V3.5z" />
    </svg>
  )
}

function IconPause() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="3" width="5" height="18" rx="2" />
      <rect x="15" y="3" width="5" height="18" rx="2" />
    </svg>
  )
}

interface PlayerControlsProps {
  size?: 'sm' | 'md' | 'lg'
}

export default function PlayerControls({ size = 'lg' }: PlayerControlsProps) {
  const { state, togglePlay, nextTrack, prevTrack } = usePlayer()
  const { isPlaying, currentTrack, activeWave } = state

  const btnSize = size === 'lg' ? 64 : size === 'md' ? 48 : 36

  return (
    <div className="flex items-center gap-8">
      <motion.button
        onClick={prevTrack}
        disabled={!currentTrack}
        className="disabled:opacity-20 disabled:cursor-not-allowed transition-opacity"
        style={{ color: activeWave?.color.primary ?? '#7C3AED', opacity: currentTrack ? 0.6 : 0.2 }}
        whileHover={{ opacity: 1 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Track anterior"
      >
        <IconPrev />
      </motion.button>

      <motion.button
        onClick={togglePlay}
        disabled={!currentTrack}
        className="flex items-center justify-center rounded-full text-white disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
        style={{
          width: btnSize,
          height: btnSize,
          backgroundColor: activeWave?.color.primary ?? '#7C3AED',
          boxShadow: `0 4px 24px ${activeWave?.color.primary ?? '#7C3AED'}50`,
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
            {isPlaying ? <IconPause /> : <IconPlay />}
          </motion.div>
        </AnimatePresence>
      </motion.button>

      <motion.button
        onClick={nextTrack}
        disabled={!currentTrack}
        className="disabled:opacity-20 disabled:cursor-not-allowed transition-opacity"
        style={{ color: activeWave?.color.primary ?? '#7C3AED', opacity: currentTrack ? 0.6 : 0.2 }}
        whileHover={{ opacity: 1 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Siguiente track"
      >
        <IconNext />
      </motion.button>
    </div>
  )
}
