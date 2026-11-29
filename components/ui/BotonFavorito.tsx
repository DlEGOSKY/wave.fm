// === components/ui/BotonFavorito.tsx ===
// Botón de corazón — toggle favorito del track actual.
// Se usa en WavePlayer y en el MiniPlayer.

'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useFavoritos } from '@/hooks/useFavoritos'
import { useToast } from './ToastSystem'
import { Track } from '@/types/wave'

interface BotonFavoritoProps {
  track: Track
  size?: 'sm' | 'md'
  primaryColor?: string
}

export default function BotonFavorito({
  track,
  size = 'md',
  primaryColor = 'var(--ui-accent)',
}: BotonFavoritoProps) {
  const { esFavorito, toggleFavorito } = useFavoritos()
  const { showToast } = useToast()
  const activo = esFavorito(track.id)
  const dim = size === 'sm' ? 16 : 20

  return (
    <motion.button
      onClick={(e) => {
        e.stopPropagation()
        const yaEra = esFavorito(track.id)
        toggleFavorito(track)
        showToast(yaEra ? 'Quitado de favoritos' : 'Agregado a favoritos', 'heart')
      }}
      whileTap={{ scale: 0.85 }}
      whileHover={{ scale: 1.1 }}
      aria-label={activo ? 'Quitar de favoritos' : 'Agregar a favoritos'}
      aria-pressed={activo}
      className="flex items-center justify-center transition-opacity"
      style={{ color: activo ? primaryColor : 'var(--ui-muted)' }}
    >
      <AnimatePresence mode="wait">
        <motion.svg
          key={activo ? 'filled' : 'empty'}
          width={dim}
          height={dim}
          viewBox="0 0 20 20"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.7, opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {activo ? (
            // Corazón relleno
            <path
              d="M10 17.5s-7-4.5-7-9a4 4 0 0 1 7-2.65A4 4 0 0 1 17 8.5c0 4.5-7 9-7 9z"
              fill={primaryColor}
            />
          ) : (
            // Corazón outline
            <path
              d="M10 17.5s-7-4.5-7-9a4 4 0 0 1 7-2.65A4 4 0 0 1 17 8.5c0 4.5-7 9-7 9z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </motion.svg>
      </AnimatePresence>
    </motion.button>
  )
}