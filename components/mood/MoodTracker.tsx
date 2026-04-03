// === components/mood/MoodTracker.tsx ===
// Muestra un resumen compacto del mood actual basado en la wave activa.
// Se usa en el WavePlayer como contexto del estado de ánimo del usuario.

'use client'

import { usePlayer } from '@/context/PlayerContext'
import { WAVES } from '@/lib/waves'

// Mapa de mood a descripción corta — sin emojis
const MOOD_LABELS: Record<string, string> = {
  nocturno:   'Modo nocturno',
  enfocado:   'En concentración',
  energético: 'Con energía',
  melancólico:'Modo introspectivo',
  alegre:     'Buen ánimo',
  tranquilo:  'Modo relajado',
  sensual:    'Noche suave',
  hype:       'Al máximo',
}

export default function MoodTracker() {
  const { state } = usePlayer()
  const { activeWave } = state

  if (!activeWave) return null

  const label = MOOD_LABELS[activeWave.mood] ?? activeWave.mood

  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
      style={{
        backgroundColor: `${activeWave.color.primary}15`,
        border: `0.5px solid ${activeWave.color.primary}30`,
        color: activeWave.color.primary,
      }}
    >
      {/* Punto indicador */}
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: activeWave.color.primary }}
      />
      {label}
    </div>
  )
}
