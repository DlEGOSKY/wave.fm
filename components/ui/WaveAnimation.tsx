// === components/ui/WaveAnimation.tsx ===
// Visualizador de ondas SVG animadas — el elemento más identitario de Wave.fm.
// 4 ondas sinusoidales con distinta amplitud, frecuencia y delay.
// Al pausar: las ondas se aplanan. Al reproducir: crecen con spring.
// El color usa --wave-primary de la wave activa.

'use client'

import { usePlayer } from '@/context/PlayerContext'

interface WaveAnimationProps {
  width?: number
  height?: number
  barCount?: number   // número de barras del visualizador
  className?: string
}

export default function WaveAnimation({
  width = 120,
  height = 32,
  barCount = 28,
  className = '',
}: WaveAnimationProps) {
  const { state } = usePlayer()
  const isPlaying = state.isPlaying

  // Genera las alturas de las barras con una curva sinusoidal
  // para que se vea como una onda de audio real
  const bars = Array.from({ length: barCount }, (_, i) => {
    const base = Math.sin((i / barCount) * Math.PI * 2) * 0.5 + 0.5
    const variation = Math.sin((i / barCount) * Math.PI * 4) * 0.3
    return Math.max(0.08, Math.min(1, base + variation))
  })

  return (
    <div
      className={`flex items-end gap-px ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    >
      {bars.map((h, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            backgroundColor: 'var(--wave-primary)',
            borderRadius: '1px',
            // Altura animada: si pausa → mínimo (3px), si reproduce → altura completa
            height: isPlaying
              ? `${h * height}px`
              : `${Math.max(3, h * height * 0.15)}px`,
            // Cada barra tiene su propio delay para crear la ilusión de movimiento
            animationDelay: isPlaying ? `${(i / barCount) * 0.6}s` : '0s',
            animationDuration: isPlaying
              ? `${0.8 + (i % 5) * 0.15}s`
              : '0s',
            animationName: isPlaying ? 'wavePulse' : 'none',
            animationTimingFunction: 'ease-in-out',
            animationIterationCount: 'infinite',
            animationDirection: i % 2 === 0 ? 'alternate' : 'alternate-reverse',
            transition: 'height 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            opacity: isPlaying ? 1 : 0.4,
          }}
        />
      ))}
    </div>
  )
}
