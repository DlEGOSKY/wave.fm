'use client'
import { useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { usePersonalSession } from '@/hooks/usePersonalSession'
import { formatTime } from '@/lib/utils'
import { PlayIcon } from '@/components/ui/MusicIcons'

export default function PersonalResume() {
  const saved = usePersonalSession()
  const { state, playSelection } = usePlayer()
  const router = useRouter()
  if (!saved || state.currentTrack) return null
  const track = saved.queue.find(item => item.id === saved.trackId)!
  const index = saved.queue.findIndex(item => item.id === saved.trackId)
  return <section className="personal-resume" aria-labelledby="personal-resume-title">
    <p className="eyebrow">CONTINÚA DONDE LO DEJASTE</p>
    <h2 id="personal-resume-title">Tu selección te espera.</h2>
    <p className="personal-resume-track">{track.title}</p>
    <p className="personal-resume-meta">{track.channel} · Video {index + 1} de {saved.queue.length}</p>
    <button className="listening-play" onClick={() => { playSelection(saved.queue, saved.trackId, saved.seconds); router.push('/reproductor') }}><PlayIcon />Retomar selección en {formatTime(saved.seconds)}</button>
    <p className="personal-resume-note">Conservamos el orden y el último punto confirmado en este navegador. La disponibilidad del video depende de YouTube.</p>
  </section>
}
