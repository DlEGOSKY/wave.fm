'use client'
import { Suspense, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { useMusicSearch } from '@/hooks/useMusicSearch'
import { useFavoritos } from '@/hooks/useFavoritos'
import { WAVES } from '@/lib/waves'
import WaveArtwork from '@/components/waves/WaveArtwork'
import FeaturedWaves from '@/components/waves/FeaturedWaves'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
import CatalogNotice from '@/components/ui/CatalogNotice'

const normalized = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
function ExplorarContent() {
  const params = useSearchParams()
  const [query, setQuery] = useState(() => (params.get('q') ?? '').slice(0, 200))
  const search = useMusicSearch(query)
  const { playSelection } = usePlayer()
  const { favoritos, toggleFavorito } = useFavoritos()
  const router = useRouter()
  useEffect(() => { setQuery((params.get('q') ?? '').slice(0, 200)) }, [params])
  const searching = query.trim().length >= 2
  const waves = searching ? WAVES.filter(wave => normalized(wave.name + ' ' + wave.tagline + ' ' + wave.mood).includes(normalized(query.trim()))) : []
  return <div className="explore-page">
    <header><p className="eyebrow">ENCUENTRA TU PRÓXIMO RECORRIDO</p><h1>Explorar</h1><p>Busca un video o descubre una wave por su nombre y su sonido.</p></header>
    <form className="explore-search" role="search" onSubmit={event => { event.preventDefault(); router.replace(query.trim() ? '/explorar?q=' + encodeURIComponent(query.trim()) : '/explorar', { scroll: false }) }}>
      <label htmlFor="explore-query">Buscar canciones y artistas</label><div><input id="explore-query" type="search" value={query} maxLength={200} onChange={event => setQuery(event.target.value)} placeholder="Artista, canción o wave…" autoComplete="off" /><button className="quiet-button" type="submit">Buscar</button></div>
    </form>
    {query.trim().length === 1 && <p role="status" className="explore-hint">Escribe al menos dos caracteres para buscar.</p>}
    {searching ? <>
      {!!waves.length && <section className="explore-wave-results" aria-labelledby="matching-waves"><h2 id="matching-waves">Waves que coinciden</h2><div>{waves.map(wave => <Link key={wave.id} href={'/wave/' + wave.id}><WaveArtwork wave={wave} /><span><strong>{wave.name}</strong><small>{wave.tagline}</small></span><span aria-hidden="true">↗</span></Link>)}</div></section>}
      <section className="explore-results" aria-labelledby="video-results" aria-busy={search.status === 'loading'}><div className="section-heading"><h2 id="video-results">Videos</h2>{search.status === 'success' && <span>{search.tracks.length} resultados</span>}</div>
        {search.status === 'loading' && <p role="status" className="search-state">Buscando videos…</p>}
        {search.status === 'error' && <div className="search-state"><p role="alert">{search.error}</p><button className="quiet-button" onClick={search.retry}>Reintentar búsqueda</button></div>}
        {search.status === 'success' && !search.tracks.length && <div className="search-state"><h3>No encontramos videos para «{query.trim()}».</h3><p>Prueba con el nombre del artista, otro título o un enlace de YouTube más abajo.</p></div>}
        <ol>{search.tracks.map(track => <li key={track.id}><button className="search-track-play" aria-label={'Reproducir ' + track.title} onClick={() => { playSelection(search.tracks, track.id); router.push('/reproductor') }}>{track.thumbnail && <Image src={track.thumbnail} alt="" width={48} height={48} />}<span><strong>{track.title}</strong><small>{track.channel}</small></span><span aria-hidden="true">▶</span></button><button className="search-favorite" aria-label={(favoritos.some(item => item.id === track.id) ? 'Quitar de' : 'Añadir a') + ' favoritos ' + track.title} aria-pressed={favoritos.some(item => item.id === track.id)} onClick={() => toggleFavorito(track)}>{favoritos.some(item => item.id === track.id) ? '♥' : '♡'}</button></li>)}</ol>
      </section>
    </> : <FeaturedWaves />}
    <details className="discovery-details"><summary>Más formas de escuchar</summary><CatalogNotice /><YouTubeLinkForm />{!searching && <div className="explore-more-waves">{WAVES.map(wave => <Link key={wave.id} href={'/wave/' + wave.id}>{wave.name} ↗</Link>)}</div>}</details>
  </div>
}
export default function ExplorarPage() { return <Suspense fallback={<p className="search-state">Cargando búsqueda…</p>}><ExplorarContent /></Suspense> }
