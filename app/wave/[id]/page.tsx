// === app/wave/[id]/page.tsx ===
'use client'

import { useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { getWaveById } from '@/lib/waves'
import { applyWaveColors } from '@/lib/utils'
import { useWaveQueue } from '@/hooks/useWaveQueue'
import WavePlayer from '@/components/player/WavePlayer'
import LoadingWave from '@/components/ui/LoadingWave'

export default function WavePage() {
  const params = useParams()
  const router = useRouter()
  const { state } = usePlayer()
  const { enterWave } = useWaveQueue()
  const initiated = useRef(false)

  const waveId = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : null

  useEffect(() => {
    if (!waveId || initiated.current) return

    const wave = getWaveById(waveId)
    if (!wave) {
      router.replace('/')
      return
    }

    // Aplicamos los colores inmediatamente — antes de cargar tracks
    applyWaveColors(wave.color)

    // Iniciamos la wave solo una vez
    initiated.current = true
    enterWave(waveId)
  }, [waveId])

  // Mostramos loading mientras carga la playlist
  if (state.isLoading || (!state.activeWave && !state.currentTrack)) {
    const wave = waveId ? getWaveById(waveId) : null
    return (
      <div
        className="h-full flex items-center justify-center"
        style={{ backgroundColor: wave?.color.bg ?? '#060608' }}
      >
        <LoadingWave message={`Cargando ${wave?.name ?? 'wave'}...`} />
      </div>
    )
  }

  return <WavePlayer />
}
