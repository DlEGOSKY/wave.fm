// === components/player/WavePlayer.tsx ===
// ACTUALIZADO — layout rediseñado con más aire y jerarquía visual.
// Estructura: header fijo → thumbnail grande → info → ondas → controles

'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'
import PlayerControls from './PlayerControls'
import ProgressBar from './ProgressBar'
import VolumeControl from './VolumeControl'
import WaveAnimation from '@/components/ui/WaveAnimation'
import LoadingWave from '@/components/ui/LoadingWave'
import { useState } from 'react'
import { truncate } from '@/lib/utils'
import ColaReproduccion from './ColaReproduccion'
import BotonFavorito from '@/components/ui/BotonFavorito'

function IconBack() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3L5 8l5 5" />
    </svg>
  )
}

function IconQueue() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M2 4h12M2 8h12M2 12h7" />
    </svg>
  )
}

export default function WavePlayer() {
  const { state } = usePlayer()
  const [colaAbierta, setColaAbierta] = useState(false)
  const { activeWave, currentTrack, isLoading, isPlaying } = state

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
    >
      {/* Fondo radial sutil */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `radial-gradient(ellipse 70% 50% at 50% 30%, ${activeWave.color.primary}18 0%, transparent 70%)`,
      }} />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-5 pb-2 flex-shrink-0">
        <Link href="/"
          className="flex items-center gap-1.5 text-xs transition-opacity hover:opacity-60"
          style={{ color: activeWave.color.primary }}>
          <IconBack />
          Waves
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

        <button
          onClick={() => setColaAbierta(true)}
          className="transition-opacity hover:opacity-60"
          style={{ color: activeWave.color.primary }}
          aria-label="Cola de reproducción"
        >
          <IconQueue />
        </button>
      </div>

      {/* Área central */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 min-h-0">
        {isLoading && !currentTrack ? (
          <LoadingWave message={`Cargando ${activeWave.name}...`} />
        ) : currentTrack ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTrack.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-5 w-full"
            >
              {/* Thumbnail */}
              <div className="relative flex-shrink-0">
                <div
                  className="w-52 h-52 rounded-full overflow-hidden relative"
                  style={{
                    boxShadow: `0 8px 60px ${activeWave.color.primary}28, 0 0 0 1px ${activeWave.color.primary}20`,
                  }}
                >
                  {currentTrack.thumbnail ? (
                    <Image
                      src={currentTrack.thumbnail}
                      alt={currentTrack.title}
                      fill
                      className="object-cover"
                      sizes="208px"
                      priority
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: activeWave.color.bg }}>
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none"
                        stroke={activeWave.color.primary} strokeWidth="1.2" strokeLinecap="round">
                        <circle cx="20" cy="20" r="16" />
                        <path d="M15 13l13 7-13 7V13z" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Anillo pulsante cuando reproduce */}
                {isPlaying && (
                  <motion.div
                    className="absolute inset-0 rounded-full pointer-events-none"
                    style={{ border: `1px solid ${activeWave.color.primary}30` }}
                    animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.1, 0.5] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
              </div>

              {/* Título, artista y favorito */}
              <div className="text-center w-full px-2">
                <h2
                  className="font-display font-bold leading-tight mb-1.5 tracking-tight"
                  style={{
                    color: activeWave.color.text,
                    fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
                  }}
                >
                  {truncate(currentTrack.title, 55)}
                </h2>
                <p className="text-sm tracking-wide mb-3"
                  style={{ color: activeWave.color.primary, opacity: 0.65 }}>
                  {truncate(currentTrack.channel, 40)}
                </p>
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

      {/* Visualizador de ondas */}
      <div className="relative z-10 flex justify-center py-1 flex-shrink-0">
        <WaveAnimation width={180} height={28} barCount={36} />
      </div>

      {/* Controles — área fija en el fondo */}
      <div className="relative z-10 flex-shrink-0 px-6 pb-6 pt-2 space-y-4">
        <ProgressBar />

        <div className="flex items-center justify-center">
          <PlayerControls size="lg" />
        </div>

        <div className="flex items-center justify-between">
          <VolumeControl />
          <p className="text-[10px] italic tracking-wide"
            style={{ color: activeWave.color.primary, opacity: 0.4 }}>
            {activeWave.tagline}
          </p>
        </div>
      </div>
      {/* Panel de cola */}
      <ColaReproduccion open={colaAbierta} onClose={() => setColaAbierta(false)} />
    </motion.div>
  )
}