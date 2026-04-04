// === app/charts/page.tsx ===
'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { useFavoritos } from '@/hooks/useFavoritos'
import { applyWaveColors } from '@/lib/utils'
import { WAVES } from '@/lib/waves'
import { Track } from '@/types/wave'
import BotonFavorito from '@/components/ui/BotonFavorito'

const GENRES = [
  { id: 'global',     label: 'Global' },
  { id: 'latino',     label: 'Latino' },
  { id: 'hiphop',     label: 'Hip Hop' },
  { id: 'pop',        label: 'Pop' },
  { id: 'electronic', label: 'Electronic' },
  { id: 'rock',       label: 'Rock' },
]

function formatTime(s: number) {
  if (!s) return ''
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

function TrendBadge({ pos, prev }: { pos: number; prev?: number }) {
  if (!prev) return <span className="text-[10px] text-wave-muted font-mono">—</span>
  const diff = prev - pos
  if (diff > 0) return <span className="text-[10px] font-mono" style={{ color: '#10B981' }}>+{diff}</span>
  if (diff < 0) return <span className="text-[10px] font-mono" style={{ color: '#EF4444' }}>{diff}</span>
  return <span className="text-[10px] text-wave-muted font-mono">—</span>
}

export default function ChartsPage() {
  const [genre, setGenre]     = useState('global')
  const [tracks, setTracks]   = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  const { state, playTrack }  = usePlayer()
  const router                = useRouter()

  const loadChart = useCallback(async (g: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/charts?genre=${g}`)
      if (!res.ok) throw new Error('Error cargando chart')
      const data = await res.json()
      setTracks(data.tracks)
    } catch {
      setError('No se pudo cargar el chart. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadChart(genre) }, [genre, loadChart])

  const handlePlay = (track: Track) => {
    if (!state.activeWave) {
      const wave = WAVES[0]
      applyWaveColors(wave.color)
      router.push(`/wave/${wave.id}`)
      setTimeout(() => playTrack(track), 400)
    } else {
      playTrack(track)
    }
  }

  const isActive = (track: Track) => state.currentTrack?.id === track.id

  return (
    <div className="px-6 py-7 max-w-2xl">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl text-wave-text tracking-tight mb-1">
          Charts
        </h1>
        <p className="text-xs text-wave-muted">
          Top canciones por género · Actualizado cada 2 horas
        </p>
      </div>

      {/* Selector de género */}
      <div className="flex gap-2 flex-wrap mb-6">
        {GENRES.map(g => (
          <button
            key={g.id}
            onClick={() => setGenre(g.id)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={{
              backgroundColor: genre === g.id ? 'var(--wave-primary)' : '#0C0C12',
              color: genre === g.id ? '#fff' : '#40405A',
              border: `0.5px solid ${genre === g.id ? 'var(--wave-primary)' : '#1A1A28'}`,
            }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-2.5 animate-pulse">
              <div className="w-5 h-3 bg-wave-surface rounded"/>
              <div className="w-9 h-9 bg-wave-surface rounded-md flex-shrink-0"/>
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-wave-surface rounded w-2/3"/>
                <div className="h-2.5 bg-wave-surface rounded w-1/3"/>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-sm text-wave-muted mb-3">{error}</p>
          <button
            onClick={() => loadChart(genre)}
            className="text-xs px-4 py-2 rounded-lg border border-wave-border text-wave-muted hover:text-wave-text transition-colors"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={genre}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-0.5"
          >
            {tracks.map((track, i) => (
              <motion.button
                key={track.id}
                onClick={() => handlePlay(track)}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03, duration: 0.2 }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left group transition-colors hover:bg-wave-surface"
                style={isActive(track) ? { backgroundColor: '#0C0C12' } : {}}
              >
                {/* Posición */}
                <div className="w-6 text-center flex-shrink-0">
                  {isActive(track) ? (
                    <div className="flex items-end justify-center gap-px" style={{ height: 14 }}>
                      {[1, 1.5, 1].map((h, j) => (
                        <div key={j} style={{
                          width: 2, height: `${h * 8}px`, borderRadius: 1,
                          backgroundColor: 'var(--wave-primary)',
                          animationName: 'wavePulse',
                          animationDuration: `${0.6 + j * 0.2}s`,
                          animationTimingFunction: 'ease-in-out',
                          animationIterationCount: 'infinite',
                          animationDirection: j === 1 ? 'alternate' : 'alternate-reverse',
                        }}/>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs font-mono text-wave-muted">
                      {i + 1}
                    </span>
                  )}
                </div>

                {/* Thumbnail */}
                <div className="relative w-9 h-9 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated">
                  {track.thumbnail && (
                    <Image src={track.thumbnail} alt={track.title}
                      fill className="object-cover" sizes="36px"/>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate"
                    style={{ color: isActive(track) ? 'var(--wave-primary)' : undefined }}>
                    {track.title}
                  </p>
                  <p className="text-[11px] text-wave-muted truncate">{track.channel}</p>
                </div>

                {/* Duración */}
                {track.duration > 0 && (
                  <span className="text-[10px] text-wave-muted font-mono flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatTime(track.duration)}
                  </span>
                )}

                {/* Favorito */}
                <div onClick={e => e.stopPropagation()}>
                  <BotonFavorito
                    track={track}
                    size="sm"
                    primaryColor="var(--wave-primary)"
                  />
                </div>
              </motion.button>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}