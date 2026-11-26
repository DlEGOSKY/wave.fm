// === components/layout/TopbarSearch.tsx ===
// Búsqueda global en el topbar — disponible en todas las páginas.
// Dropdown con resultados en vivo, debounced 400ms.
// Click en resultado reproduce sin interrumpir la wave activa.

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'
import { fetchSearch } from '@/lib/api'
import { applyWaveColors } from '@/lib/utils'
import { WAVES } from '@/lib/waves'
import { Track } from '@/types/wave'

function IconSearch() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="6" cy="6" r="4.5"/>
      <path d="m9.5 9.5 2.5 2.5"/>
    </svg>
  )
}

function IconPlay() {
  return (
    <svg width="11" height="11" viewBox="0 0 11 11" fill="currentColor">
      <path d="M2 1.5l8 4-8 4V1.5z"/>
    </svg>
  )
}

export default function TopbarSearch() {
  const [query, setQuery]       = useState('')
  const [results, setResults]   = useState<Track[]>([])
  const [loading, setLoading]   = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen]         = useState(false)
  const debounceRef             = useRef<NodeJS.Timeout | null>(null)
  const inputRef                = useRef<HTMLInputElement>(null)
  const containerRef            = useRef<HTMLDivElement>(null)

  const { state, playTrack }    = usePlayer()
  const router                  = useRouter()

  // Cierra el dropdown al click fuera
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setResults([])
    setLoading(false)
    setError(null)
    if (query.trim().length < 2) { setOpen(false); return () => controller.abort() }
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      setOpen(true)
      try {
        const { tracks } = await fetchSearch(query.trim(), 6, controller.signal)
        if (!controller.signal.aborted) setResults(tracks)
      } catch (error) {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'No se pudo buscar.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 400)
    return () => { controller.abort(); if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query])

  const handlePlay = useCallback((track: Track) => {
    setOpen(false)
    setQuery('')

    if (!state.activeWave) {
      const wave = WAVES[0]
      applyWaveColors(wave.color)
      playTrack(track, wave)
      router.push(`/wave/${wave.id}`)
    } else {
      playTrack(track)
    }
  }, [state.activeWave, playTrack, router])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      setQuery('')
      inputRef.current?.blur()
    }
    // Enter reproduce el primer resultado
    if (e.key === 'Enter' && results.length > 0) {
      handlePlay(results[0])
    }
  }

  return (
    <div ref={containerRef} className="relative flex-1 max-w-sm">
      {/* Input */}
      <div
        className="flex items-center gap-2 h-8 rounded-lg px-3 border transition-all duration-200"
        style={{
          backgroundColor: '#0C0C12',
          borderColor: open || query ? 'var(--wave-primary)' : '#1A1A28',
        }}
      >
        <span className="text-wave-muted flex-shrink-0">
          {loading
            ? <div className="w-3 h-3 rounded-full border border-wave-muted border-t-transparent animate-spin"/>
            : <IconSearch />
          }
        </span>
        <input
          ref={inputRef}
          type="search"
          aria-label="Buscar música"
          maxLength={200}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Buscar canciones, artistas..."
          className="flex-1 bg-transparent text-xs text-wave-text placeholder:text-wave-muted outline-none min-w-0"
          autoComplete="off"
        />
        {query && (
          <button
            aria-label="Borrar búsqueda"
            onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus() }}
            className="text-wave-muted hover:text-wave-text transition-colors flex-shrink-0"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M1.5 1.5l9 9M10.5 1.5l-9 9"/>
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown de resultados */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden z-50"
            style={{
              backgroundColor: '#12121A',
              border: '0.5px solid #1A1A28',
              boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
              minWidth: 0,
            }}
          >
            <div className="py-1">
              {error && <p role="alert" className="p-4 text-xs text-wave-text">{error}</p>}
              {!error && !loading && !results.length && <p role="status" className="p-4 text-xs text-wave-muted">No hay resultados. Prueba otra búsqueda.</p>}

              {results.map((track, i) => (
                <motion.button
                  key={track.id}
                  onClick={() => handlePlay(track)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-wave-elevated transition-colors group text-left"
                >
                  {/* Thumbnail */}
                  <div className="relative w-8 h-8 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated">
                    {track.thumbnail && (
                      <Image src={track.thumbnail} alt={track.title}
                        fill className="object-cover" sizes="32px"/>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span style={{ color: 'var(--wave-primary)' }}><IconPlay /></span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-wave-text truncate">
                      {track.title}
                    </p>
                    <p className="text-[10px] text-wave-muted truncate">
                      {track.channel}
                    </p>
                  </div>

                  {/* Activo */}
                  {state.currentTrack?.id === track.id && (
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: 'var(--wave-primary)' }}/>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Footer — ir a explorar */}
            <div
              className="px-3 py-2 border-t"
              style={{ borderColor: '#1A1A28' }}
            >
              <button
                onClick={() => {
                  setOpen(false)
                  router.push(`/explorar?q=${encodeURIComponent(query)}`)
                }}
                className="text-[10px] transition-colors w-full text-left"
                style={{ color: 'var(--wave-primary)', opacity: 0.7 }}
              >
                Ver todos los resultados para "{query}"
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}