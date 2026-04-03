// === components/ui/AutoplayOverlay.tsx ===
// En iOS y Android, el autoplay de audio requiere un gesto del usuario.
// Este overlay aparece la primera vez que se abre la app en móvil.
// Un solo tap desbloquea el audio para toda la sesión.
// No vuelve a aparecer — se guarda en sessionStorage.

'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface AutoplayOverlayProps {
  onUnlock: () => void
}

export default function AutoplayOverlay({ onUnlock }: AutoplayOverlayProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Solo en móvil y solo si no se desbloqueó antes en esta sesión
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    const alreadyUnlocked = sessionStorage.getItem('wavefm:audio-unlocked')

    if (isMobile && !alreadyUnlocked) {
      setVisible(true)
    }
  }, [])

  const handleTap = () => {
    sessionStorage.setItem('wavefm:audio-unlocked', '1')
    setVisible(false)
    onUnlock()
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center"
          style={{ backgroundColor: '#060608F0', backdropFilter: 'blur(8px)' }}
          onClick={handleTap}
        >
          {/* Ícono de onda */}
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="mb-8"
          >
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
              {/* Ondas concéntricas */}
              <circle cx="28" cy="28" r="8" fill="var(--wave-primary)" opacity="1" />
              <circle cx="28" cy="28" r="16" stroke="var(--wave-primary)" strokeWidth="1" opacity="0.4" />
              <circle cx="28" cy="28" r="24" stroke="var(--wave-primary)" strokeWidth="0.5" opacity="0.2" />
            </svg>
          </motion.div>

          <p
            className="font-display font-semibold text-xl tracking-tight mb-2"
            style={{ color: 'var(--wave-text)' }}
          >
            Tap to start your wave
          </p>
          <p className="text-sm text-wave-muted">
            Toca para activar el audio
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
