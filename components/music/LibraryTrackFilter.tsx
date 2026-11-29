'use client'
import { useRef } from 'react'

export default function LibraryTrackFilter<T extends string>({ id, label, query, onQuery, order, onOrder, options }: {
  id: string; label: string; query: string; onQuery: (value: string) => void; order: T; onOrder: (value: T) => void; options: { value: T; label: string }[]
}) {
  const input = useRef<HTMLInputElement>(null)
  return <div className="library-track-tools">
    <div className="library-track-search"><label htmlFor={id + '-query'}>Buscar en {label}</label><div className="library-track-input">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg>
      <input ref={input} id={id + '-query'} type="search" maxLength={200} value={query} onChange={event => onQuery(event.target.value)} placeholder="Video o canal…" autoComplete="off" />
      {query && <button type="button" aria-label={'Borrar búsqueda de ' + label} onClick={() => { onQuery(''); input.current?.focus() }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>}
    </div></div>
    <div className="library-track-sort"><label htmlFor={id + '-order'}>Ordenar {label}</label><select id={id + '-order'} value={order} onChange={event => onOrder(event.target.value as T)}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
  </div>
}
