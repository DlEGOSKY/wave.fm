'use client'
import Link from 'next/link'
import { useSavedWaves } from '@/hooks/useSavedWaves'
import { useWaveCheckpoints } from '@/hooks/useWaveCheckpoints'
import { getWaveById } from '@/lib/waves'
import { sessionKey, waveHref } from '@/lib/wave-sessions'
import WaveArtwork from './WaveArtwork'
import { formatTime } from '@/lib/utils'
export default function SavedWaveLibrary({ compact = false }: { compact?: boolean }) {
  const { saved, remove } = useSavedWaves()
  const checkpoints = useWaveCheckpoints()
  if (compact && !saved.length && !checkpoints.length) return null
  return <section className="saved-library" aria-labelledby="saved-title"><div className="section-heading"><div><p className="eyebrow">TU FRECUENCIA</p><h2 id="saved-title">Tus waves</h2></div><span>En este dispositivo</span></div>
    {!saved.length && <p className="library-empty">Guarda una selección con tu nombre y tus ajustes. La encontrarás aquí cuando vuelvas.</p>}
    <div className="saved-grid">{saved.slice(0, compact ? 3 : 200).map(item => {
      const wave = getWaveById(item.waveId)!
      const checkpoint = checkpoints.find(point => sessionKey(point.waveId, point.options) === item.id)
      return <article className="saved-card" key={item.id}><div className="saved-art"><WaveArtwork wave={wave} /></div><div><h3><Link href={waveHref(item.waveId, item.options)}>{item.name}</Link></h3><p>{wave.name} · {item.options.vocals === 'instrumental' ? 'Sin voces' : 'Selección completa'}</p>{checkpoint && <p>Guardado en {formatTime(checkpoint.seconds)}</p>}<div className="saved-actions"><Link className="quiet-button" href={waveHref(item.waveId, item.options)}>{checkpoint ? 'Retomar wave' : 'Abrir wave'}</Link>{!compact && <button className="remove-wave" onClick={() => remove(item.id)} aria-label={`Quitar ${item.name} de tus waves`}>Quitar</button>}</div></div></article>
    })}</div>
    {!!checkpoints.length && <div className="continue-list"><h3>Continúa donde lo dejaste</h3>{checkpoints.slice(0, compact ? 1 : 6).map(point => <Link key={sessionKey(point.waveId, point.options)} href={waveHref(point.waveId, point.options)}><span>{getWaveById(point.waveId)?.name}</span><span>{formatTime(point.seconds)} · Retomar</span></Link>)}</div>}
    {compact && saved.length > 3 && <Link className="quiet-button" href="/biblioteca">Ver todas mis waves</Link>}
  </section>
}
