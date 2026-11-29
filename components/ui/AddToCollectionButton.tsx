'use client'
import { Track } from '@/types/wave'
import { useCollectionPicker } from '@/context/CollectionPickerContext'

export default function AddToCollectionButton({ track, artworkId, showLabel = false }: { track: Track; artworkId?: string; showLabel?: boolean }) {
  const open = useCollectionPicker()
  return <button className={showLabel ? 'collection-add-trigger quiet-button' : 'collection-add-trigger'} aria-label={'Añadir ' + track.title + ' a una colección'} title="Añadir a una colección" onClick={event => { event.currentTarget.focus(); open(track, artworkId) }}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 6h12M4 11h8M4 16h5M17 12v8m-4-4h8" /></svg>
    {showLabel && <span>Guardar en colección</span>}
  </button>
}
