'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { getWaveById } from '@/lib/waves'
import { applyWaveColors } from '@/lib/utils'
import { useWaveQueue } from '@/hooks/useWaveQueue'
import WavePlayer from '@/components/player/WavePlayer'
import LoadingWave from '@/components/ui/LoadingWave'
export default function WavePage() {
  const params = useParams()
  const id = typeof params.id === 'string' ? params.id : ''
  const wave = getWaveById(id)
  const { state } = usePlayer()
  const { enterWave, cancelWave, loadingWaveId, error } = useWaveQueue()
  useEffect(() => {
    if (!wave) return
    applyWaveColors(wave.color)
    void enterWave(wave.id)
    return cancelWave
  }, [wave, enterWave, cancelWave])
  if (!wave) return <section className="empty-state"><h1>Wave no encontrada</h1><Link href="/">Elegir una wave</Link></section>
  if (error) return <section className="empty-state" role="alert"><p className="eyebrow">No pudimos cargar {wave.name}</p><h1>Volvamos a intentarlo.</h1><p>{error}</p><button className="action-button" onClick={() => void enterWave(id, true)}>Reintentar carga</button><Link className="quiet-button" href="/reproductor#youtube-link">Abrir un enlace de YouTube</Link><Link href="/">Elegir otra wave</Link></section>
  if (loadingWaveId === id || state.activeWave?.id !== id || !state.currentTrack) return <div className="empty-state"><LoadingWave message={`Cargando ${wave.name}…`} /></div>
  return <WavePlayer />
}
