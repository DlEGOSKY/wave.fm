// === components/player/PanelLetras.tsx ===
// Panel de letras deslizable — se abre desde el player.
// Muestra las letras con scroll, estado de carga y error elegante.

'use client'

import { useDialogFocus } from '@/hooks/useDialogFocus'
import { motion, AnimatePresence } from 'framer-motion'
import { useLyrics } from '@/hooks/useLyrics'
import { usePlayer } from '@/context/PlayerContext'
import { Track } from '@/types/wave'

interface PanelLetrasProps {
  open: boolean
  onClose: () => void
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M3 3l12 12M15 3L3 15"/>
    </svg>
  )
}

function IconMusic() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none"
      stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
      <path d="M12 26V10l14-3v16"/>
      <circle cx="9" cy="26" r="3"/>
      <circle cx="23" cy="23" r="3"/>
    </svg>
  )
}

function ContenidoLetras({ track }: { track: Track }) {
  const { lyrics, loading, error } = useLyrics(track)

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 gap-3 py-16">
        <div className="w-5 h-5 rounded-full border-2 border-wave-muted border-t-transparent animate-spin"/>
        <p className="text-xs text-wave-muted">Buscando letras...</p>
      </div>
    )
  }

  if (error || !lyrics) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 gap-3 py-16"
        style={{ color: 'var(--ui-muted)' }}>
        <IconMusic/>
        <p className="text-sm text-wave-muted text-center px-4">
          {error ?? 'Letras no disponibles.'}
        </p>
        <p className="text-xs text-center px-6 opacity-60"
          style={{ color: 'var(--ui-muted)' }}>
          Las letras están disponibles para canciones con nombre de artista claro.
          Videos de compilaciones o mixes no tienen letras.
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {lyrics.split('\n').map((line, i) => (
          <p
            key={i}
            className="leading-relaxed text-sm"
            style={{
              color: line.trim() === '' ? 'transparent' : 'var(--ui-text)',
              marginBottom: line.trim() === '' ? '0.75rem' : '0.1rem',
              // Estrofas vacías actúan como separadores
              userSelect: 'text',
            }}
          >
            {line.trim() === '' ? '\u00a0' : line}
          </p>
        ))}
        {/* Espacio al final para scroll cómodo */}
        <div style={{ height: 60 }}/>
      </motion.div>
    </div>
  )
}

export default function PanelLetras({ open, onClose }: PanelLetrasProps) {
  const panelRef = useDialogFocus(open, onClose)
  const { state } = usePlayer()
  const { currentTrack } = state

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
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            onClick={onClose}
          />

          {/* Panel — sube desde abajo en mobile, desliza desde la derecha en desktop */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Letras de la canción"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed bottom-0 left-0 right-0 z-50 flex flex-col rounded-t-2xl sm:rounded-t-none sm:rounded-l-2xl"
            style={{
              backgroundColor: 'var(--ui-inset)',
              borderTop: '0.5px solid var(--ui-border)',
              maxHeight: '85vh',
              // En desktop ocupa el lado derecho
            }}
          >
            {/* Handle de drag visual */}
            <div className="flex justify-center pt-3 pb-1 sm:hidden">
              <div className="w-10 h-1 rounded-full bg-wave-border"/>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0"
              style={{ borderColor: 'var(--ui-border)' }}>
              <div>
                <p className="text-sm font-semibold text-wave-text">Letras</p>
                {currentTrack && (
                  <p className="text-xs text-wave-muted truncate max-w-[200px] mt-0.5">
                    {currentTrack.title}
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                aria-label="Cerrar letras"
                className="text-wave-muted hover:text-wave-text transition-colors p-1"
              >
                <IconClose/>
              </button>
            </div>

            {/* Contenido */}
            {currentTrack ? (
              <ContenidoLetras track={currentTrack}/>
            ) : (
              <div className="flex items-center justify-center flex-1 py-16">
                <p className="text-sm text-wave-muted">Ningún track activo.</p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}