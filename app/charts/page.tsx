'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { useGenreSelection } from '@/hooks/useGenreSelection'
import TrackList from '@/components/music/TrackList'

const GENRES = [
  { id: 'global', label: 'Variado' }, { id: 'latino', label: 'Latino' },
  { id: 'hiphop', label: 'Hip hop' }, { id: 'pop', label: 'Pop' },
  { id: 'electronic', label: 'Electrónica' }, { id: 'rock', label: 'Rock' },
]
export default function GenresPage() {
  const [genre, setGenre] = useState('global')
  const selection = useGenreSelection(genre)
  const { state, playSelection } = usePlayer()
  const router = useRouter()
  const label = GENRES.find(item => item.id === genre)!.label
  return <div className="genres-page">
    <header className="product-page-heading"><p className="eyebrow">SIGUE OTRO SONIDO</p><h1>Géneros</h1><p>Explora videos por estilo y crea un recorrido con lo que encuentres. Cada selección reúne videos encontrados en YouTube para ese estilo.</p></header>
    <div className="genre-filters" role="group" aria-label="Elegir género">{GENRES.map(item => <button key={item.id} aria-pressed={genre === item.id} onClick={() => setGenre(item.id)}>{item.label}</button>)}</div>
    <section aria-labelledby="genre-title" aria-busy={selection.status === 'loading'}>
      <div className="section-heading"><h2 id="genre-title">{label}</h2>{selection.status === 'success' && <span>{selection.tracks.length} videos</span>}</div>
      {selection.status === 'loading' && <p role="status" className="search-state">Buscando una selección de {label.toLocaleLowerCase('es')}…</p>}
      {selection.status === 'error' && <div className="search-state"><p role="alert">{selection.error}</p><div className="studio-actions"><button className="quiet-button" onClick={selection.retry}>Reintentar selección</button><Link className="quiet-button" href="/">Escuchar waves editoriales</Link></div></div>}
      {selection.status === 'success' && !selection.tracks.length && <div className="search-state"><h3>Esta búsqueda no devolvió videos.</h3><p>Elige otro género o vuelve a intentarlo.</p><button className="quiet-button" onClick={selection.retry}>Reintentar selección</button></div>}
      {selection.partial && <p role="status" className="genre-notice">Parte de la búsqueda no respondió. Puedes escuchar estos videos o reintentar para completar la selección. <button onClick={selection.retry}>Reintentar selección</button></p>}
      <TrackList tracks={selection.tracks} currentId={state.currentTrack?.id} onPlay={id => { playSelection(selection.tracks, id); router.push('/reproductor') }} />
    </section>
  </div>
}
