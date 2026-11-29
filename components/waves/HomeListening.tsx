'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { useWaveQueue } from '@/context/WaveQueueContext'
import { useWaveCheckpoints } from '@/hooks/useWaveCheckpoints'
import { usePersonalSession } from '@/hooks/usePersonalSession'
import { getWaveById, PERSONAL_SELECTION_VIEW } from '@/lib/waves'
import { getEditorialWave, waveHref } from '@/lib/wave-sessions'
import { formatTime } from '@/lib/utils'
import WaveArtwork from './WaveArtwork'

export default function HomeListening() {
  const { state, togglePlay, playSelection } = usePlayer()
  const { enterWave } = useWaveQueue()
  const checkpoints = useWaveCheckpoints()
  const personal = usePersonalSession()
  const router = useRouter()
  const checkpoint = [...checkpoints].sort((a, b) => b.updatedAt - a.updatedAt)[0]
  const active = !!state.currentTrack
  const usePersonal = !active && !!personal && (!checkpoint || personal.updatedAt > checkpoint.updatedAt)
  const personalTrack = usePersonal ? personal.queue.find(track => track.id === personal.trackId) : undefined
  const editorialWave = active ? state.activeWave : usePersonal ? null : getWaveById(checkpoint?.waveId ?? 'night-drive')!
  const wave = editorialWave ?? PERSONAL_SELECTION_VIEW
  const waveId = editorialWave?.id
  const profile = getEditorialWave(waveId ?? '')
  const savedSeconds = usePersonal ? personal.seconds : checkpoint?.seconds
  const saved = savedSeconds !== undefined
  const label = active ? state.isPlaying ? 'SONANDO AHORA' : 'TU SESIÓN EN PAUSA' : saved ? 'CONTINÚA DONDE LO DEJASTE' : 'UN BUEN LUGAR PARA EMPEZAR'
  const href = active || usePersonal ? '/reproductor' : waveHref(waveId!, checkpoint?.options)
  const start = () => {
    if (active) { togglePlay(); return }
    router.push(href)
    if (usePersonal) { playSelection(personal.queue, personal.trackId, personal.seconds); return }
    void enterWave(waveId!, true, checkpoint?.options, checkpoint ? { trackId: checkpoint.trackId, seconds: checkpoint.seconds } : undefined)
  }
  return <section className="home-listening" aria-label="Tu próxima escucha">
    <div className="listening-art"><WaveArtwork wave={wave} /><span className="listening-edition">{usePersonal || (active && !state.activeWave) ? 'TU SELECCIÓN' : 'WAVE / ' + (waveId === 'night-drive' ? '01' : 'FM')}</span></div>
    <div className="listening-copy"><p className="eyebrow">{label}</p><h2>{wave.name}</h2><p className="listening-description">{active ? state.currentTrack!.title : personalTrack ? personalTrack.title : checkpoint ? 'Tu selección te espera en ' + formatTime(checkpoint.seconds) + '.' : 'Baja las luces. Sube los sintetizadores. Encuentra tu ritmo.'}</p><p className="listening-texture">{active ? state.currentTrack!.channel : personalTrack ? personalTrack.channel + ' · ' + personal!.queue.length + ' videos en tu recorrido' : profile?.texture}</p>
      <div className="listening-actions"><button className="listening-play" onClick={start}><span aria-hidden="true">{active && state.isPlaying ? 'Ⅱ' : '▶'}</span>{active ? state.isPlaying ? 'Pausar' : 'Seguir escuchando' : saved ? 'Retomar en ' + formatTime(savedSeconds!) : 'Escuchar ' + wave.name}</button><Link href={href} className="listening-details">{active ? 'Abrir reproductor' : 'Ver selección'} <span aria-hidden="true">↗</span></Link></div>
    </div>
    <span className="listening-mark" aria-hidden="true">w.</span>
  </section>
}
