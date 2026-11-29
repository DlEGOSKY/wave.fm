'use client'
import { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { useMusicSearch } from '@/hooks/useMusicSearch'
import { SearchIcon } from '@/components/ui/MusicIcons'

export default function TopbarSearch() {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const container = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const search = useMusicSearch(query, 6)
  const { playSelection } = usePlayer()
  const router = useRouter()
  const visible = open && query.trim().length >= 2
  const selected = active >= 0 && active < search.tracks.length ? active : -1
  useEffect(() => {
    const close = (event: PointerEvent) => { if (!container.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  function play(index: number) {
    const track = search.tracks[index]
    if (!track) return
    playSelection(search.tracks, track.id)
    setOpen(false); setQuery(''); setActive(-1)
    router.push('/reproductor')
  }
  function explore() { setOpen(false); router.push('/explorar?q=' + encodeURIComponent(query.trim())) }
  return <div ref={container} className="global-search" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <div className="global-search-input"><SearchIcon /><input ref={input} type="search" role="combobox" aria-label="Buscar música" aria-autocomplete="list" aria-expanded={visible} aria-controls={visible ? id + '-list' : undefined} aria-activedescendant={visible && selected >= 0 ? id + '-' + selected : undefined} value={query} maxLength={200} placeholder="Canciones, artistas…" autoComplete="off"
      onChange={event => { setQuery(event.target.value); setActive(-1); setOpen(true) }} onFocus={() => setOpen(true)}
      onKeyDown={event => {
        if (event.key === 'Escape') { event.preventDefault(); setOpen(false); setActive(-1) }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault(); setOpen(true)
          if (search.tracks.length) setActive(value => event.key === 'ArrowDown' ? (value + 1) % search.tracks.length : (value <= 0 ? search.tracks.length : value) - 1)
        }
        if (event.key === 'Enter' && query.trim().length >= 2) { event.preventDefault(); if (visible && selected >= 0) play(selected); else explore() }
      }} />{query && <button aria-label="Borrar búsqueda" onClick={() => { setQuery(''); setActive(-1); input.current?.focus() }}>×</button>}</div>
    {visible && <div className="global-search-popup">
      {search.status === 'loading' && <p role="status">Buscando…</p>}
      {search.status === 'error' && <div><p role="alert">{search.error}</p><button className="quiet-button" onClick={search.retry}>Reintentar búsqueda</button></div>}
      {search.status === 'success' && !search.tracks.length && <p role="status">No hay resultados. Prueba otro nombre.</p>}
      <div role="listbox" id={id + '-list'} aria-label="Resultados de música">
        {search.tracks.map((track, index) => <button key={track.id} role="option" aria-selected={selected === index} id={id + '-' + index} tabIndex={-1} className="global-search-option" onMouseDown={event => event.preventDefault()} onClick={() => play(index)}>
          {track.thumbnail && <Image src={track.thumbnail} alt="" width={40} height={40} />}<span><strong>{track.title}</strong><small>{track.channel}</small></span><span aria-hidden="true">▶</span>
        </button>)}
      </div>
      <button className="global-search-all" onClick={explore}>Ver resultados completos ↗</button>
    </div>}
  </div>
}
