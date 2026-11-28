// === app/explorar/page.tsx ===
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter, useSearchParams } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { fetchSearch } from '@/lib/api'
import { applyWaveColors } from '@/lib/utils'
import { WAVES } from '@/lib/waves'
import { Track } from '@/types/wave'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
import CatalogNotice from '@/components/ui/CatalogNotice'
import Image from 'next/image'


function fmt(s: number) {
  if (!s || s > 86400) return ''
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return `${m}:${sec.toString().padStart(2, '0')}`
}

function IconSearch() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="7" cy="7" r="5" /><path d="m11 11 3 3" />
    </svg>
  )
}

function TrackRow({ track, index, onPlay, isActive }: {
  track: Track; index: number
  onPlay: (t: Track) => void; isActive: boolean
}) {
  return (
    <motion.button
      onClick={() => onPlay(track)}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.035, duration: 0.22 }}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg group text-left transition-colors hover:bg-wave-surface"
    >
      <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated">
        {track.thumbnail && (
          <Image src={track.thumbnail} alt={track.title} fill className="object-cover" sizes="40px" />
        )}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 14 14" fill={isActive ? 'var(--wave-primary)' : 'white'}>
            <path d="M3 2l9 5-9 5V2z" />
          </svg>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate"
          style={{ color: isActive ? 'var(--wave-primary)' : undefined }}>
          {track.title}
        </p>
        <p className="text-xs text-wave-muted truncate">{track.channel}</p>
      </div>
      {fmt(track.duration) && (
        <span className="text-[11px] text-wave-muted font-mono flex-shrink-0">
          {fmt(track.duration)}
        </span>
      )}
    </motion.button>
  )
}

import { Suspense } from 'react'

function ExplorarContent() {
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [results, setResults] = useState<Track[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const { state, playTrack, playWave } = usePlayer()
  const router = useRouter()

  useEffect(() => { setQuery(searchParams.get('q') ?? '') }, [searchParams])
  useEffect(() => {
    const controller = new AbortController()
    setResults([]); setError(null); setIsSearching(false)
    if (query.trim().length < 2) return () => controller.abort()
    debounceRef.current = setTimeout(async () => {
      setIsSearching(true)
      try {
        const { tracks } = await fetchSearch(query.trim(), 12, controller.signal)
        if (!controller.signal.aborted) setResults(tracks)
      } catch (error) {
        if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'No se pudo buscar.')
      } finally { if (!controller.signal.aborted) setIsSearching(false) }
    }, 450)
    return () => { controller.abort(); if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query])

  const handlePlayTrack = useCallback((track: Track) => {
    if (state.activeWave) {
      // Hay wave activa — insertamos el track al frente de la cola y lo reproducimos
      playTrack(track)
    } else {
      // Sin wave activa — arrancamos con Night Drive como wave base
      const wave = WAVES[0]
      applyWaveColors(wave.color)
      // Ponemos el track buscado como cola de 1 y arrancamos
      playWave(wave, [track, ...results.filter(t => t.id !== track.id)])
      router.push(`/wave/${wave.id}`)
    }
  }, [state.activeWave, playTrack, playWave, results, router])

  const handleWaveClick = (waveId: string) => {
    const wave = WAVES.find(w => w.id === waveId)!
    applyWaveColors(wave.color)
    router.push(`/wave/${waveId}`)
  }

  const showResults = query.trim().length >= 2

  return (
    <div className="px-6 py-7 max-w-3xl">
      <h1 className="font-display font-bold text-2xl text-wave-text tracking-tight mb-6">
        Explorar
      </h1>

      <CatalogNotice />
      <YouTubeLinkForm />
      {/* Buscador */}
      <div className="relative mb-8">
        <div className="flex items-center gap-3 w-full h-12 rounded-xl px-4 border transition-colors"
          style={{ backgroundColor: '#0C0C12', borderColor: query ? 'var(--wave-primary)' : '#1A1A28' }}>
          <span className="text-wave-muted flex-shrink-0"><IconSearch /></span>
          <input
            ref={inputRef}
            type="search"
            aria-label="Buscar canciones y artistas"
            maxLength={200}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Busca canciones, artistas..."
            className="flex-1 min-w-0 bg-transparent text-sm text-wave-text placeholder:text-wave-muted outline-none"
            autoComplete="off"
          />
          {isSearching && (
            <div className="w-4 h-4 rounded-full border-2 border-wave-muted border-t-transparent animate-spin flex-shrink-0" />
          )}
          {query && !isSearching && (
            <button aria-label="Borrar búsqueda" onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus() }}
              className="text-wave-muted hover:text-wave-text transition-colors flex-shrink-0">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M2 2l10 10M12 2L2 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Resultados */}
      <AnimatePresence mode="wait">
        {showResults && (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-8">
            {error ? (
              <p className="text-sm text-wave-muted text-center py-8">{error}</p>
            ) : results.length === 0 && !isSearching ? (
              <p className="text-sm text-wave-muted text-center py-8">Sin resultados para "{query}"</p>
            ) : (
              <>
                <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-2">
                  {isSearching ? 'Buscando...' : `${results.length} resultados`}
                </p>
                <div className="space-y-0.5">
                  {results.map((track, i) => (
                    <TrackRow key={track.id} track={track} index={i}
                      onPlay={handlePlayTrack}
                      isActive={state.currentTrack?.id === track.id} />
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Waves cuando no hay búsqueda */}
      {!showResults && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-4">
            Waves disponibles
          </p>
          <div className="grid grid-cols-1 gap-2">
            {WAVES.map((wave, i) => (
              <motion.button key={wave.id} onClick={() => handleWaveClick(wave.id)}
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.025, duration: 0.22 }}
                className="flex items-center justify-between w-full text-left px-4 py-3.5 rounded-xl"
                style={{ background: wave.gradient, border: `0.5px solid ${wave.color.primary}30` }}
                whileHover={{ scale: 1.005 }} whileTap={{ scale: 0.995 }}
              >
                <div>
                  <p className="font-display font-semibold text-sm" style={{ color: wave.color.secondary }}>
                    {wave.name}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: wave.color.primary, opacity: 0.65 }}>
                    {wave.tagline}
                  </p>
                </div>
                <div className="flex items-end gap-0.5 mr-2" style={{ height: 14 }}>
                  {[40,65,100,75,50].map((h, j) => (
                    <div key={j} style={{
                      width: 3, height: `${h}%`, borderRadius: 1,
                      backgroundColor: j < wave.energy ? wave.color.primary : 'transparent',
                      border: `1px solid ${j < wave.energy ? wave.color.primary : wave.color.primary + '25'}`,
                    }} />
                  ))}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default function ExplorarPage() {
  return (
    <Suspense fallback={<div className="px-6 py-7"><p className="text-wave-muted text-sm">Cargando...</p></div>}>
      <ExplorarContent />
    </Suspense>
  )
}