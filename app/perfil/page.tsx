'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMoodTracking } from '@/hooks/useMoodTracking'
import { useFavoritos } from '@/hooks/useFavoritos'
import { usePlayer } from '@/context/PlayerContext'
import { formatListeningTime, listeningSummary } from '@/lib/listening-summary'
import WaveArtwork from '@/components/waves/WaveArtwork'
import TrackList from '@/components/music/TrackList'

export default function ListeningPage() {
  const { readHistory } = useMoodTracking()
  const { favoritos } = useFavoritos()
  const { state, playSelection } = usePlayer()
  const router = useRouter()
  const summary = listeningSummary(readHistory(), favoritos)
  const top = summary.topWaves[0]
  const maximum = Math.max(...summary.hours, 1)
  return <div className="listening-page">
    <header className="product-page-heading"><p className="eyebrow">TU RECORRIDO, EN ESTE DISPOSITIVO</p><h1>Mi escucha</h1><p>Un resumen de tus sesiones de waves y de los videos que guardaste. Tus datos se guardan en este navegador.</p></header>
    <dl className="listening-metrics">
      <div><dt>Tiempo en waves</dt><dd>{formatListeningTime(summary.seconds)}<small>Reproducción confirmada</small></dd></div>
      <div><dt>Días con escucha</dt><dd>{summary.days}<small>Días distintos registrados</small></dd></div>
      <div><dt>Videos iniciados en waves</dt><dd>{summary.plays}<small>Incluye nuevas reproducciones</small></dd></div>
      <div><dt>Favoritos guardados</dt><dd>{favoritos.length}<small>En este navegador</small></dd></div>
    </dl>
    <details className="listening-data-note"><summary>Qué cuentan estas cifras</summary><p>El tiempo corresponde a las waves y solo avanza cuando YouTube confirma reproducción. Las pausas no se cuentan. Las búsquedas, colecciones y videos por enlace se conservan en el historial, pero su tiempo todavía no se incluye aquí. Hay un máximo de 500 sesiones locales; estas cifras resumen los registros disponibles.</p><p>“Días con escucha” cuenta fechas diferentes, sin exigir días consecutivos. Los canales de favoritos se ordenan por videos guardados; no indican cuánto los has escuchado.</p></details>
    {!summary.sessions && <section className="listening-empty"><h2>Tu próximo recorrido empieza aquí.</h2><p>Escucha una wave para comenzar tu resumen. Tus favoritos ya están disponibles más abajo si has guardado alguno.</p><Link href="/" className="action-button">Elegir una wave</Link></section>}
    {top && <section className="listening-highlight" aria-labelledby="top-wave-title"><div className="listening-highlight-art"><WaveArtwork wave={top.wave} /></div><div><p className="eyebrow">LA WAVE CON MÁS TIEMPO</p><h2 id="top-wave-title">{top.wave.name}</h2><p>{formatListeningTime(top.seconds)} · {top.sessions} {top.sessions === 1 ? 'sesión' : 'sesiones'}</p><Link className="quiet-button" href={'/wave/' + top.wave.id}>Volver a esta wave ↗</Link></div></section>}
    {!!summary.topWaves.length && <section className="listening-section" aria-labelledby="listened-waves-title"><div className="section-heading"><h2 id="listened-waves-title">Waves que te acompañan</h2><span>Por tiempo registrado</span></div><ol className="listened-waves">{summary.topWaves.map(({ wave, seconds, sessions }) => <li key={wave.id}><Link href={'/wave/' + wave.id}><WaveArtwork wave={wave} /><span><strong>{wave.name}</strong><small>{sessions} {sessions === 1 ? 'sesión' : 'sesiones'}</small></span><span>{formatListeningTime(seconds)}</span></Link></li>)}</ol></section>}
    {!!summary.sessions && <section className="listening-section" aria-labelledby="listening-hours-title"><h2 id="listening-hours-title">Tus sesiones por hora de inicio</h2><p className="listening-caption">Hora local de este dispositivo. Cada sesión se agrupa por su hora de inicio.</p><div className="listening-hours" aria-hidden="true">{summary.hours.map((value, hour) => <div key={hour} style={{ height: Math.max(3, value / maximum * 100) + '%' }} data-empty={!value} />)}</div><div className="listening-hours-labels" aria-hidden="true"><span>00 h</span><span>12 h</span><span>23 h</span></div><details className="listening-hour-table"><summary>Ver los datos por hora</summary><table><caption>Tiempo de waves agrupado por inicio de sesión</caption><thead><tr><th scope="col">Hora local</th><th scope="col">Tiempo registrado</th></tr></thead><tbody>{summary.hours.map((value, hour) => <tr key={hour}><th scope="row">{String(hour).padStart(2, '0')}:00</th><td>{formatListeningTime(value)}</td></tr>)}</tbody></table></details></section>}
    {!!summary.channels.length && <section className="listening-section" aria-labelledby="favorite-channels-title"><h2 id="favorite-channels-title">Canales en tus favoritos</h2><p className="listening-caption">Por número de videos guardados.</p><ol className="favorite-channels">{summary.channels.map(([channel, count]) => <li key={channel}><strong>{channel}</strong><span>{count} {count === 1 ? 'video' : 'videos'}</span></li>)}</ol></section>}
    {!!favoritos.length && <section className="listening-section" aria-labelledby="recent-favorites-title"><div className="section-heading"><h2 id="recent-favorites-title">Últimos favoritos</h2><Link href="/biblioteca">Ver biblioteca ↗</Link></div><TrackList tracks={favoritos.slice(0, 5)} currentId={state.currentTrack?.id} onPlay={id => { playSelection(favoritos, id); router.push('/reproductor') }} /></section>}
  </div>
}
