// === components/player/WavePlayer.tsx ===
// ACTUALIZADO — transición visual entre canciones + layout mobile responsive

'use client'

import { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'
import PlayerControls from './PlayerControls'
import ProgressBar from './ProgressBar'
import VolumeControl from './VolumeControl'
import WaveAnimation from '@/components/ui/WaveAnimation'
import LoadingWave from '@/components/ui/LoadingWave'
import BotonFavorito from '@/components/ui/BotonFavorito'
import ColaReproduccion from './ColaReproduccion'
import { useToast } from '@/components/ui/ToastSystem'
import PanelLetras from './PanelLetras'
import { truncate } from '@/lib/utils'

function IconBack() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3L5 8l5 5"/>
    </svg>
  )
}

function IconLyrics() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M2 4h12M2 7h8M2 10h10M2 13h6"/>
    </svg>
  )
}

function IconQueue() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M2 4h12M2 8h12M2 12h7"/>
    </svg>
  )
}

export default function WavePlayer() {
  const { state } = usePlayer()
  const { activeWave, currentTrack, isLoading, isPlaying } = state
  const [colaAbierta, setColaAbierta] = useState(false)
  const [letrasAbiertas, setLetrasAbiertas] = useState(false)
  const { showToast } = useToast()
  const touchStartX = useRef(0)
  const touchStartY = useRef(0)

  const { nextTrack, prevTrack } = usePlayer()

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }, [])

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current
    const dy = e.changedTouches[0].clientY - touchStartY.current
    // Solo swipe horizontal con más de 60px y menos vertical (no scroll)
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.8) return
    if (dx < 0) {
      nextTrack()
      showToast('Siguiente canción', 'next')
    } else {
      prevTrack()
      showToast('Canción anterior', 'prev')
    }
  }, [nextTrack, prevTrack, showToast])

  if (!activeWave) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-wave-muted text-sm">Ninguna wave activa.</p>
        <Link href="/"
          className="text-xs px-4 py-2 rounded-lg border border-wave-border text-wave-muted hover:text-wave-text transition-colors">
          Volver al inicio
        </Link>
      </div>
    )
  }

  return (
    <motion.div
      className="flex flex-col h-full relative overflow-hidden"
      style={{ backgroundColor: activeWave.color.bg }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Fondo radial */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(ellipse 80% 60% at 50% 30%, ${activeWave.color.primary}15 0%, transparent 70%)`,
      }}/>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-4 pb-2 flex-shrink-0">
        <Link href="/"
          className="flex items-center gap-1.5 text-xs transition-opacity hover:opacity-60 p-1"
          style={{ color: activeWave.color.primary }}>
          <IconBack/>
          <span className="hidden sm:inline">Waves</span>
        </Link>

        <div className="text-center">
          <p className="text-[9px] tracking-[0.15em] uppercase mb-0.5"
            style={{ color: activeWave.color.primary, opacity: 0.5 }}>
            Ahora en
          </p>
          <p className="font-display font-semibold text-sm tracking-tight"
            style={{ color: activeWave.color.secondary }}>
            {activeWave.name}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setLetrasAbiertas(true)}
            className="transition-opacity hover:opacity-60 p-1"
            style={{ color: activeWave.color.primary }}
            aria-label="Ver letras"
          >
            <IconLyrics/>
          </button>
          <button
            onClick={() => setColaAbierta(true)}
            className="transition-opacity hover:opacity-60 p-1"
            style={{ color: activeWave.color.primary }}
            aria-label="Cola de reproducción"
          >
            <IconQueue/>
          </button>
        </div>
      </div>

      {/* Área central — flex-1 para ocupar espacio disponible */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 min-h-0 py-2">
        {isLoading && !currentTrack ? (
          <LoadingWave message={`Cargando ${activeWave.name}...`}/>
        ) : currentTrack ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTrack.id}
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-4 w-full"
            >
              {/* Thumbnail — tamaño adaptativo */}
              <div className="relative flex-shrink-0">
                <motion.div
                  className="rounded-full overflow-hidden relative"
                  style={{
                    // clamp: mínimo 160px, ideal 40vw, máximo 220px
                    width: 'clamp(160px, 40vw, 220px)',
                    height: 'clamp(160px, 40vw, 220px)',
                    boxShadow: `0 8px 60px ${activeWave.color.primary}28, 0 0 0 1px ${activeWave.color.primary}20`,
                  }}
                  // Rotación sutil mientras reproduce
                  animate={isPlaying ? { rotate: [0, 1, -1, 0] } : { rotate: 0 }}
                  transition={isPlaying
                    ? { duration: 8, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.3 }
                  }
                >
                  {currentTrack.thumbnail ? (
                    <Image
                      src={currentTrack.thumbnail}
                      alt={currentTrack.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 40vw, 220px"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: activeWave.color.bg }}>
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none"
                        stroke={activeWave.color.primary} strokeWidth="1.2" strokeLinecap="round">
                        <circle cx="20" cy="20" r="16"/>
                        <path d="M15 13l13 7-13 7V13z"/>
                      </svg>
                    </div>
                  )}
                </motion.div>

                {/* Anillo pulsante */}
                {isPlaying && (
                  <motion.div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{ border: `1px solid ${activeWave.color.primary}25` }}
                    animate={{ scale: [1, 1.07, 1], opacity: [0.4, 0.1, 0.4] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
              </div>

              {/* Título, artista y favorito */}
              <div className="text-center w-full">
                <motion.h2
                  className="font-display font-bold leading-tight mb-1 tracking-tight"
                  style={{
                    color: activeWave.color.text,
                    fontSize: 'clamp(0.95rem, 2.5vw, 1.2rem)',
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {truncate(currentTrack.title, 52)}
                </motion.h2>
                <motion.p
                  className="text-sm mb-3"
                  style={{ color: activeWave.color.primary, opacity: 0.65 }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.65 }}
                  transition={{ delay: 0.15 }}
                >
                  {truncate(currentTrack.channel, 38)}
                </motion.p>
                <div className="flex justify-center">
                  <BotonFavorito
                    track={currentTrack}
                    primaryColor={activeWave.color.primary}
                  />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : null}
      </div>

      {/* Ondas */}
      <div className="relative z-10 flex justify-center py-1 flex-shrink-0">
        <WaveAnimation width={160} height={24} barCount={32}/>
      </div>

      {/* Controles — padding adaptativo */}
      <div className="relative z-10 flex-shrink-0 px-5 pb-5 pt-2 space-y-3">
        <ProgressBar/>

        <div className="flex items-center justify-center">
          <PlayerControls size="lg"/>
        </div>

        {/* Volumen — oculto en móvil muy pequeño */}
        <div className="flex items-center justify-between">
          <div className="hidden xs:block">
            <VolumeControl/>
          </div>
          <div className="xs:hidden"/>
          <p className="text-[10px] italic tracking-wide"
            style={{ color: activeWave.color.primary, opacity: 0.4 }}>
            {activeWave.tagline}
          </p>
        </div>
      </div>

      {/* Panel de cola */}
      <ColaReproduccion open={colaAbierta} onClose={() => setColaAbierta(false)}/>

      {/* Panel de letras */}
      <PanelLetras open={letrasAbiertas} onClose={() => setLetrasAbiertas(false)}/>
    </motion.div>
  )
}