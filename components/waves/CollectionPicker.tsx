'use client'
import { FormEvent, useEffect, useId, useRef, useState } from 'react'
import { useCollections } from '@/hooks/useCollections'
import { useDialogFocus } from '@/hooks/useDialogFocus'
import { CollectionResult, MAX_COLLECTIONS, MAX_COLLECTION_TRACKS } from '@/lib/collections'
import { EDITORIAL_WAVES, getEditorialWave } from '@/lib/wave-sessions'
import { getWaveById } from '@/lib/waves'
import { Track } from '@/types/wave'
import { useToast } from '@/components/ui/ToastSystem'
import WaveArtwork from './WaveArtwork'

export default function CollectionPicker({ track, artworkId, onClose }: { track: Track; artworkId?: string; onClose: () => void }) {
  const library = useCollections()
  const panel = useDialogFocus(true, onClose)
  const { showToast } = useToast()
  const [ready, setReady] = useState(false)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [cover, setCover] = useState(() => getEditorialWave(artworkId ?? '')?.id ?? 'night-drive')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)
  const id = useId()
  const full = library.collections.length + library.archived.length >= MAX_COLLECTIONS
  useEffect(() => { setReady(true) }, [])
  useEffect(() => {
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow }
  }, [])
  useEffect(() => { if (creating) nameInput.current?.focus() }, [creating])
  const finish = (result: CollectionResult, message: string) => {
    if (!result.ok) { setError(result.message); return }
    setError('')
    if (!result.persisted) {
      setCreating(false)
      setNotice('El video se conserva solo en esta pestaña: el navegador no permite guardar datos de forma permanente.')
      panel.current?.querySelector<HTMLButtonElement>('button:not([disabled])')?.focus()
      return
    }
    showToast(message, 'wave')
    onClose()
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    finish(library.create(name, cover, [track]), 'Colección creada con el video.')
  }
  return <div className="collection-picker-overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={id + '-title'} aria-describedby={id + '-track'} className="collection-picker">
      <header className="collection-picker-heading"><div><p className="eyebrow">DALE UN LUGAR A ESTE VIDEO</p><h2 id={id + '-title'}>Guardar en colección</h2></div><button className="quiet-button" aria-label="Cerrar selector de colecciones" onClick={onClose}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button></header>
      <div className="collection-picker-content">
        <div id={id + '-track'} className="collection-picker-track"><strong>{track.title}</strong><span>{track.channel}</span></div>
        <p className="collection-picker-local">Se guarda en este navegador. Puedes exportar tus colecciones desde la Biblioteca.</p>
        {error && <p className="collection-picker-error" role="alert">{error}</p>}
        {notice && <p className="collection-picker-notice" role="status">{notice}</p>}
        {!ready ? <p role="status">Cargando tus colecciones…</p> : <>
          <button className="quiet-button collection-picker-create" aria-expanded={creating} aria-controls={creating ? id + '-form' : undefined} disabled={full && !creating} onClick={() => { setCreating(value => !value); setError('') }}>{creating ? 'Volver a mis colecciones' : 'Crear una colección'}</button>
          {full && <p className="collection-picker-local">Has alcanzado el límite de 20 colecciones, incluidas las archivadas.</p>}
          {creating ? <form id={id + '-form'} onSubmit={submit} className="collection-picker-form">
            <label htmlFor={id + '-name'}>Nombre de la nueva colección</label><input ref={nameInput} id={id + '-name'} maxLength={60} required value={name} onChange={event => { setName(event.target.value); setError('') }} placeholder="Tu próximo recorrido" />
            <fieldset><legend>Elige una portada</legend><div className="collection-picker-artworks">{EDITORIAL_WAVES.map(profile => { const wave = getWaveById(profile.id)!; return <button key={profile.id} type="button" aria-label={'Portada ' + wave.name} aria-pressed={cover === profile.id} onClick={() => setCover(profile.id)}><WaveArtwork wave={wave} /></button> })}</div></fieldset>
            <p className="collection-picker-local">La colección se crea con este video como primer elemento.</p><button type="submit" className="action-button" disabled={!name.trim()}>Crear y añadir video</button>
          </form> : <div className="collection-picker-list">
            {!library.collections.length && <p className="collection-picker-empty">{library.archived.length ? 'No tienes colecciones activas. Restaura una desde la Biblioteca o crea una nueva si tienes espacio.' : 'Crea tu primera colección para guardar este video.'}</p>}
            {library.collections.map(collection => {
              const contains = collection.tracks.some(item => item.id === track.id)
              const capacity = collection.tracks.length >= MAX_COLLECTION_TRACKS
              return <button key={collection.id} className="collection-picker-choice" disabled={contains || capacity} onClick={() => finish(library.addTracks(collection.id, [track]), 'Video añadido a ' + collection.name + '.')}>
                <WaveArtwork wave={getWaveById(collection.artworkId)!} /><span><strong>{collection.name}</strong><small>{contains ? 'Ya está aquí' : capacity ? 'Completa · 100 videos' : collection.tracks.length + (collection.tracks.length === 1 ? ' video' : ' videos')}</small></span><span aria-hidden="true">{contains ? '✓' : '+'}</span>
              </button>
            })}
          </div>}
          {!!library.archived.length && <p className="collection-picker-local">Tienes {library.archived.length} {library.archived.length === 1 ? 'colección archivada' : 'colecciones archivadas'}. Puedes restaurarlas desde la Biblioteca.</p>}
        </>}
      </div>
    </div>
  </div>
}
