'use client'
import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useFavoritos } from '@/hooks/useFavoritos'
import { useHistorial } from '@/hooks/useHistorial'
import { usePlayer } from '@/context/PlayerContext'
import { FavoriteOrder, HistoryOrder, selectFavoriteTracks, selectHistoryEntries } from '@/lib/library-search'
import SavedWaveLibrary from '@/components/waves/SavedWaveLibrary'
import LibraryAccount from '@/components/waves/LibraryAccount'
import CollectionsLibrary from '@/components/waves/CollectionsLibrary'
import TrackList from '@/components/music/TrackList'
import LibraryTrackFilter from '@/components/music/LibraryTrackFilter'
import ListeningHistoryList from '@/components/music/ListeningHistoryList'

export default function BibliotecaPage() {
  const { favoritos, eliminarFavorito, limpiarFavoritos } = useFavoritos()
  const { historial } = useHistorial()
  const [tab, setTab] = useState<'waves' | 'colecciones' | 'favoritos' | 'historial'>('waves')
  const [favoriteQuery, setFavoriteQuery] = useState('')
  const [favoriteOrder, setFavoriteOrder] = useState<FavoriteOrder>('saved')
  const [historyQuery, setHistoryQuery] = useState('')
  const [historyOrder, setHistoryOrder] = useState<HistoryOrder>('newest')
  const [confirmClear, setConfirmClear] = useState(false)
  const favoriteHeading = useRef<HTMLHeadingElement>(null)
  const clearButton = useRef<HTMLButtonElement>(null)
  const { state, playSelection } = usePlayer()
  const router = useRouter()
  const visibleFavorites = useMemo(() => selectFavoriteTracks(favoritos, favoriteQuery, favoriteOrder), [favoritos, favoriteQuery, favoriteOrder])
  const visibleHistory = useMemo(() => selectHistoryEntries(historial, historyQuery, historyOrder), [historial, historyQuery, historyOrder])
  const totalDuration = favoritos.reduce((sum, track) => sum + track.duration, 0)
  const hours = Math.floor(totalDuration / 3600)
  const minutes = Math.floor(totalDuration % 3600 / 60)

  return <div className="library-page">
    <header className="library-page-heading"><p className="eyebrow">TU MÚSICA, A TU MANERA</p><h1>Mi Biblioteca</h1><p>Guarda un momento, reúne tus descubrimientos y vuelve cuando quieras.</p></header>
    <div className="library-navigation" aria-label="Secciones de la biblioteca">{(['waves', 'colecciones', 'favoritos', 'historial'] as const).map(value => <button key={value} onClick={() => { setTab(value); setConfirmClear(false) }} aria-pressed={tab === value}>{value === 'waves' ? 'Waves guardadas' : value === 'colecciones' ? 'Colecciones' : value === 'favoritos' ? 'Favoritos (' + favoritos.length + ')' : 'Historial (' + historial.length + ')'}</button>)}</div>
    {tab === 'waves' && <><SavedWaveLibrary /><LibraryAccount /></>}
    {tab === 'colecciones' && <CollectionsLibrary />}
    {tab === 'favoritos' && <section className="library-favorites" aria-labelledby="favorites-title">
      <div className="library-tracks-heading"><div><p className="eyebrow">LO QUE QUIERES VOLVER A ESCUCHAR</p><h2 ref={favoriteHeading} tabIndex={-1} id="favorites-title">Tus favoritos</h2><p>{favoritos.length} {favoritos.length === 1 ? 'video guardado' : 'videos guardados'}{totalDuration > 0 ? ' · ' + (hours ? hours + ' h ' : '') + minutes + ' min de duración total' : ''}</p></div>
        {!!favoritos.length && <button ref={clearButton} className="quiet-button" aria-expanded={confirmClear} aria-controls={confirmClear ? 'confirm-clear-favorites' : undefined} onClick={() => setConfirmClear(value => !value)}>Limpiar todo</button>}
      </div>
      {confirmClear && !!favoritos.length && <div className="library-clear-confirm" id="confirm-clear-favorites" role="group" aria-label="Confirmar limpieza de favoritos"><p>Se quitarán los {favoritos.length} favoritos, también los que no ves en esta búsqueda. Las colecciones se conservan.</p><div><button className="quiet-button" onClick={() => { limpiarFavoritos(); setConfirmClear(false); favoriteHeading.current?.focus() }}>Sí, limpiar</button><button className="quiet-button" onClick={() => { setConfirmClear(false); clearButton.current?.focus() }}>Cancelar</button></div></div>}
      {!favoritos.length ? <div className="library-tracks-empty"><h3>Tus próximos descubrimientos van aquí.</h3><p>Toca el corazón de un video para tenerlo a mano cuando quieras.</p><Link className="quiet-button" href="/explorar">Explorar música ↗</Link></div> : <>
        <LibraryTrackFilter id="favorites" label="favoritos" query={favoriteQuery} onQuery={setFavoriteQuery} order={favoriteOrder} onOrder={setFavoriteOrder} options={[{ value: 'saved', label: 'Últimos guardados' }, { value: 'title', label: 'Título · A a Z' }, { value: 'channel', label: 'Canal · A a Z' }]} />
        <p className="library-results-count" role="status">{visibleFavorites.length} de {favoritos.length} favoritos · Por título o canal</p>
        {!visibleFavorites.length ? <div className="library-tracks-empty"><h3>No hay favoritos que coincidan.</h3><p>Prueba otra palabra o borra la búsqueda para verlos todos.</p></div> : <><p className="library-queue-note">Al reproducir un video, la cola sigue esta selección y este orden.</p><TrackList tracks={visibleFavorites} currentId={state.currentTrack?.id} onPlay={id => { playSelection(visibleFavorites, id); router.push('/reproductor') }} onFavoriteToggle={(track, button) => { const row = button.closest('li'); const neighbour = row?.nextElementSibling ?? row?.previousElementSibling; const next = neighbour?.querySelector<HTMLButtonElement>('.music-track-play'); (next ?? favoriteHeading.current)?.focus(); eliminarFavorito(track.id) }} /></>}
      </>}
    </section>}
    {tab === 'historial' && <section className="library-history" aria-labelledby="history-title">
      <div className="library-tracks-heading"><div><p className="eyebrow">LOS VIDEOS DE TU RECORRIDO</p><h2 id="history-title">Tu historial</h2><p>Reproducciones iniciadas en este navegador. Las fechas usan tu hora local.</p></div></div>
      {!historial.length ? <div className="library-tracks-empty"><h3>Tu historial empieza al escuchar.</h3><p>Aquí aparecerán los videos cuando comience su reproducción.</p><Link className="quiet-button" href="/">Elegir una wave ↗</Link></div> : <>
        <LibraryTrackFilter id="history" label="historial" query={historyQuery} onQuery={setHistoryQuery} order={historyOrder} onOrder={setHistoryOrder} options={[{ value: 'newest', label: 'Más recientes' }, { value: 'oldest', label: 'Más antiguos' }]} />
        <p className="library-results-count" role="status">{visibleHistory.length} de {historial.length} registros · Por título, canal o wave</p>
        {!visibleHistory.length ? <div className="library-tracks-empty"><h3>No hay registros que coincidan.</h3><p>Prueba otro título, canal o nombre de wave.</p></div> : <><p className="library-queue-note">Cada fila abre su video como una selección personal.</p><ListeningHistoryList entries={visibleHistory} currentId={state.currentTrack?.id} onPlay={track => { playSelection([track]); router.push('/reproductor') }} /></>}
      </>}
    </section>}
  </div>
}
