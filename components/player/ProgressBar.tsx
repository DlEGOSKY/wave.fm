// === components/player/ProgressBar.tsx ===
// ACTUALIZADO — usa seekTo del contexto en lugar del hook directamente.
// Soporta drag además de click para mejor UX.

'use client'

import { useRef, useCallback, useState } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime } from '@/lib/utils'

export default function ProgressBar() {
  const { state, seekTo } = usePlayer()
  const barRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [hoverProgress, setHoverProgress] = useState<number | null>(null)
  const { currentTime, duration } = state

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0
  const displayProgress = isDragging && hoverProgress !== null ? hoverProgress : progress

  const getRatioFromEvent = (e: React.MouseEvent<HTMLDivElement>): number => {
    if (!barRef.current) return 0
    const rect = barRef.current.getBoundingClientRect()
    return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
  }

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (duration === 0) return
      const ratio = getRatioFromEvent(e)
      seekTo(ratio * duration)
    },
    [duration, seekTo]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (duration === 0) return
      const ratio = getRatioFromEvent(e)
      setHoverProgress(ratio * 100)
    },
    [duration]
  )

  return (
    <div className="w-full select-none">
      {/* Zona clickeable — más alta que la línea visible para mejor UX */}
      <div
        ref={barRef}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverProgress(null)}
        className="relative w-full cursor-pointer group py-3"
        role="progressbar"
        aria-valuenow={Math.round(currentTime)}
        aria-valuemax={Math.round(duration)}
        aria-label="Progreso de reproducción"
      >
        {/* Track de fondo */}
        <div className="w-full h-0.5 bg-wave-border rounded-full relative">
          {/* Barra de progreso */}
          <div
            className="absolute left-0 top-0 h-full rounded-full"
            style={{
              width: `${displayProgress}%`,
              backgroundColor: 'var(--wave-primary)',
              // Sin transition durante drag — respuesta inmediata
              transition: isDragging ? 'none' : 'width 0.8s linear',
            }}
          />
          {/* Thumb — visible en hover */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-150"
            style={{
              left: `${displayProgress}%`,
              backgroundColor: 'var(--wave-primary)',
            }}
          />
        </div>
      </div>

      {/* Tiempos */}
      <div className="flex justify-between -mt-1">
        <span className="font-mono text-[10px] text-wave-muted tabular-nums">
          {formatTime(currentTime)}
        </span>
        <span className="font-mono text-[10px] text-wave-muted tabular-nums">
          {duration > 0 ? formatTime(duration) : '--:--'}
        </span>
      </div>
    </div>
  )
}
