// === components/waves/WaveGrid.tsx ===
// ACTUALIZADO — grid responsive con agrupación por categoría.

'use client'

import { WAVES } from '@/lib/waves'
import WaveCard from './WaveCard'

// Agrupación visual — mismas waves, diferente presentación
const GRUPOS = [
  {
    label: 'Para el mood',
    ids: ['night-drive', 'sad-hours', 'good-vibes', 'chill-wave', 'after-hours'],
  },
  {
    label: 'Para moverse',
    ids: ['gym-mode', 'hype-up', 'reggaeton-clasico', 'trap-latino', 'salsa-caliente', 'electronic'],
  },
  {
    label: 'Para escuchar',
    ids: ['focus-deep', 'jazz-cafe', 'indie-vibes', 'r-and-b-soul', 'hip-hop-clasico', 'pop-hits', 'rock-clasico'],
  },
]

export default function WaveGrid() {
  // Índice global para el delay de animación escalonada
  let globalIndex = 0

  return (
    <div className="space-y-8">
      {GRUPOS.map((grupo) => {
        const waves = grupo.ids
          .map((id) => WAVES.find((w) => w.id === id))
          .filter(Boolean) as typeof WAVES

        return (
          <div key={grupo.label}>
            <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
              {grupo.label}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {waves.map((wave) => {
                const idx = globalIndex++
                return <WaveCard key={wave.id} wave={wave} index={idx} />
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
