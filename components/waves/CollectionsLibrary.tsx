'use client'
import CollectionBackup from './CollectionBackup'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCollections } from '@/hooks/useCollections'
import { useFavoritos } from '@/hooks/useFavoritos'
import { usePlayer } from '@/context/PlayerContext'
import { CollectionResult, TrackCollection } from '@/lib/collections'
import { EDITORIAL_WAVES } from '@/lib/wave-sessions'
import { getWaveById } from '@/lib/waves'
import WaveArtwork from './WaveArtwork'

function CollectionForm({ initial, onSave, onCancel }: { initial?: TrackCollection; onSave: (name: string, artworkId: string) => void; onCancel: () => void }) {
  const id = useId()
  const [name, setName] = useState(initial?.name ?? '')
  const [artworkId, setArtworkId] = useState(initial?.artworkId ?? 'night-drive')
  return <form className="collection-form" onSubmit={event => { event.preventDefault(); onSave(name, artworkId) }}>
    <label htmlFor={id}>Nombre de la colección</label>
    <input id={id} value={name} onChange={event => setName(event.target.value)} maxLength={60} required placeholder="Por ejemplo, tardes sin prisa" />
    <fieldset><legend>Portada de la colección</legend><div className="collection-covers">{EDITORIAL_WAVES.map(profile => {
      const wave = getWaveById(profile.id)!
      return <button type="button" key={wave.id} aria-label={`Portada ${wave.name}`} aria-pressed={artworkId === wave.id} onClick={() => setArtworkId(wave.id)}><WaveArtwork wave={wave} /></button>
    })}</div></fieldset>
    <div className="studio-actions"><button className="action-button" disabled={!name.trim()}>{initial ? 'Guardar cambios' : 'Crear colección'}</button><button type="button" className="quiet-button" onClick={onCancel}>Cancelar</button></div>
  </form>
}

export default function CollectionsLibrary() {
  const library = useCollections()
  const { favoritos } = useFavoritos()
  const { playSelection } = usePlayer()
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [favoriteId, setFavoriteId] = useState('')
  const editorRef = useRef<HTMLElement>(null)
  const pendingFocus = useRef<{ id: string; direction: 'up' | 'down' } | null>(null)
  const selected = library.collections.find(item => item.id === selectedId)
  const available = favoritos.filter(track => !selected?.tracks.some(item => item.id === track.id))
  const pickedFavorite = available.find(track => track.id === favoriteId) ?? available[0]
  const report = (result: CollectionResult, success: string) => {
    setMessage(!result.ok ? result.message : result.persisted ? success : 'El navegador no permite guardar datos. Los cambios se conservan solo en esta pestaña.')
    return result.ok
  }
  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    const row = editorRef.current?.querySelector(`[data-track-id="${CSS.escape(target.id)}"]`)
    const button = row?.querySelector<HTMLButtonElement>(`[data-direction="${target.direction}"]`)
    const enabled = button?.disabled ? row?.querySelector<HTMLButtonElement>('.queue-move:not(:disabled)') : button
    enabled?.focus()
  }, [selected?.tracks])
  const play = (collection: TrackCollection, trackId?: string) => {
    if (!collection.tracks.length) return
    playSelection(collection.tracks, trackId)
    router.push('/reproductor')
  }
  return <section className="collections-library" aria-labelledby="collections-title">
    <div className="section-heading"><div><p className="eyebrow">HECHO POR TI</p><h2 id="collections-title">Tus colecciones</h2></div><span>En este dispositivo</span></div>
    <p className="collection-intro">Reúne tus favoritos y dales un recorrido propio. Las colecciones se guardan en este navegador y conservan los videos aunque los quites de favoritos.</p>
    <p className="collection-message" role="status">{message}</p>
    <CollectionBackup collections={[...library.collections, ...library.archived]} onImport={library.importCollections} report={report} />
    {selected ? <section ref={editorRef} className="collection-editor" aria-label={`Colección ${selected.name}`}>
      <button className="quiet-button" onClick={() => { setSelectedId(null); setEditing(false); setMessage('') }}>← Todas mis colecciones</button>
      <div className="collection-detail-heading"><div className="collection-detail-art"><WaveArtwork wave={getWaveById(selected.artworkId)!} /></div><div><p className="eyebrow">TU SELECCIÓN · {selected.tracks.length} VIDEOS</p><h3>{selected.name}</h3><div className="studio-actions"><button className="action-button" disabled={!selected.tracks.length} onClick={() => play(selected)}>Escuchar colección</button><button className="quiet-button" onClick={() => setEditing(value => !value)}>Editar colección</button><button className="quiet-button" onClick={() => { if (report(library.archive(selected.id, true), 'Colección archivada. Puedes restaurarla más abajo.')) { setSelectedId(null); setEditing(false) } }}>Archivar colección</button></div></div></div>
      {editing && <CollectionForm key={selected.id} initial={selected} onCancel={() => setEditing(false)} onSave={(name, artworkId) => { if (report(library.rename(selected.id, name, artworkId), 'Colección actualizada.')) setEditing(false) }} />}
      <div className="collection-add"><label htmlFor="collection-favorite">Añadir desde favoritos</label>{available.length ? <><div><select id="collection-favorite" value={pickedFavorite?.id ?? ''} onChange={event => setFavoriteId(event.target.value)}>{available.map(track => <option key={track.id} value={track.id}>{track.title} · {track.channel}</option>)}</select><button className="quiet-button" onClick={() => { if (pickedFavorite) report(library.addTracks(selected.id, [pickedFavorite]), 'Video añadido a la colección.') }}>Añadir video</button></div>{available.length > 1 && <button className="collection-text-button" onClick={() => report(library.addTracks(selected.id, available), 'Favoritos añadidos sin duplicados.')}>Añadir los {available.length} favoritos disponibles</button>}</> : <p>{favoritos.length ? 'Todos tus favoritos ya están en esta colección.' : 'Guarda videos con el corazón para añadirlos aquí.'}</p>}</div>
      {selected.tracks.length ? <ol className="collection-track-list">{selected.tracks.map((track, index) => <li key={track.id} data-track-id={track.id}>
        <button className="collection-track-play" onClick={() => play(selected, track.id)} aria-label={`Reproducir ${track.title}`}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span><strong>{track.title}</strong><small>{track.channel}</small></span><span aria-hidden="true">▶</span></button>
        <div className="collection-track-actions"><button className="queue-move" data-direction="up" aria-label={`Subir ${track.title}`} disabled={index === 0} onClick={() => { pendingFocus.current = { id: track.id, direction: 'up' }; report(library.moveTrack(selected.id, track.id, -1), `Video movido a la posición ${index}.`) }}>↑</button><button className="queue-move" data-direction="down" aria-label={`Bajar ${track.title}`} disabled={index === selected.tracks.length - 1} onClick={() => { pendingFocus.current = { id: track.id, direction: 'down' }; report(library.moveTrack(selected.id, track.id, 1), `Video movido a la posición ${index + 2}.`) }}>↓</button><button className="collection-text-button" aria-label={`Quitar ${track.title} de la colección`} onClick={() => report(library.removeTrack(selected.id, track.id), 'Video quitado de la colección. Tus favoritos se conservan.')}>Quitar</button></div>
      </li>)}</ol> : <div className="collection-empty"><h4>El primer video marca el camino.</h4><p>Añade uno de tus favoritos para empezar esta colección.</p></div>}
    </section> : <>
      {creating ? <CollectionForm onCancel={() => setCreating(false)} onSave={(name, artworkId) => { const result = library.create(name, artworkId); if (report(result, 'Colección creada en este dispositivo.') && result.ok) { setCreating(false); setSelectedId(result.id); setEditing(false) } }} /> : <button className="action-button" onClick={() => { setCreating(true); setMessage('') }}>Nueva colección</button>}
      {!library.collections.length && !creating && <div className="collection-empty"><h3>Un nombre, una portada, tu música.</h3><p>Crea una colección para tus viajes, tardes de estudio o descubrimientos.</p></div>}
      <div className="collection-grid">{library.collections.map(collection => <button className="collection-card" key={collection.id} onClick={() => { setSelectedId(collection.id); setEditing(false); setMessage('') }}><WaveArtwork wave={getWaveById(collection.artworkId)!} /><span><strong>{collection.name}</strong><small>{collection.tracks.length} {collection.tracks.length === 1 ? 'video' : 'videos'} <span aria-hidden="true">↗</span></small></span></button>)}</div>
    </>}
    {!!library.archived.length && <details className="collection-archive"><summary>Archivadas ({library.archived.length})</summary>{library.archived.map(collection => <div key={collection.id}><span>{collection.name} · {collection.tracks.length} videos</span><button className="quiet-button" onClick={() => report(library.archive(collection.id, false), 'Colección restaurada con todos sus videos.')}>Restaurar {collection.name}</button></div>)}</details>}
  </section>
}
