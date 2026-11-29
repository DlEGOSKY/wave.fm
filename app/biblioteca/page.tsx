// === app/biblioteca/page.tsx ===
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useFavoritos } from '@/hooks/useFavoritos'
import { useHistorial } from '@/hooks/useHistorial'
import { getWaveById } from '@/lib/waves'
import { usePlayer } from '@/context/PlayerContext'
import { Track } from '@/types/wave'
import { formatTime } from '@/lib/utils'
import SavedWaveLibrary from '@/components/waves/SavedWaveLibrary'
import LibraryAccount from '@/components/waves/LibraryAccount'
import CollectionsLibrary from '@/components/waves/CollectionsLibrary'

function IconTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3.5h10M5.5 3.5V2.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v1M11 3.5l-.7 7.5a1 1 0 0 1-1 .9H4.7a1 1 0 0 1-1-.9L3 3.5" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor">
      <path d="M2.5 1.5l9 5-9 5V1.5z" />
    </svg>
  )
}

function TrackFavoritoRow({ track, index, onPlay, onEliminar, isActive }: {
  track: Track
  index: number
  onPlay: (track: Track) => void
  onEliminar: (id: string) => void
  isActive: boolean
}) {

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ delay: index * 0.03, duration: 0.25 }}
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg group transition-colors hover:bg-wave-surface"
    >
      {/* Número / play */}
      <div className="w-11 text-center flex-shrink-0">
        <button onClick={() => onPlay(track)} aria-label={`Reproducir ${track.title}`} style={{ color: 'var(--wave-secondary)' }}><IconPlay /></button>
      </div>

      {/* Thumbnail */}
      <div className="relative w-9 h-9 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated">
        {track.thumbnail && (
          <Image src={track.thumbnail} alt={track.title} fill className="object-cover" sizes="36px" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate"
          style={{ color: isActive ? 'var(--wave-primary)' : undefined }}>
          {track.title}
        </p>
        <p className="text-xs text-wave-muted truncate">{track.channel}</p>
      </div>

      {/* Duración */}
      {track.duration > 0 && (
        <span className="text-[11px] text-wave-muted font-mono flex-shrink-0">
          {formatTime(track.duration)}
        </span>
      )}

      {/* Eliminar */}
      <button
        onClick={() => onEliminar(track.id)}
        className="text-wave-muted hover:text-red-400 transition-colors opacity-100 flex-shrink-0 ml-1"
        aria-label="Quitar de favoritos"
      >
        <IconTrash />
      </button>
    </motion.div>
  )
}

export default function BibliotecaPage() {
  const { favoritos, eliminarFavorito, limpiarFavoritos } = useFavoritos()
  const { historial } = useHistorial()
  const [tab, setTab] = useState<'waves' | 'colecciones' | 'favoritos' | 'historial'>('waves')
  const { state, playSelection } = usePlayer()
  const router = useRouter()
  const [confirmLimpiar, setConfirmLimpiar] = useState(false)

  const handlePlay = (track: Track) => {
    playSelection(tab === 'favoritos' ? favoritos : [track], track.id)
    router.push('/reproductor')
  }

  const totalDuracion = favoritos.reduce((sum, t) => sum + (t.duration ?? 0), 0)
  const horas = Math.floor(totalDuracion / 3600)
  const minutos = Math.floor((totalDuracion % 3600) / 60)

  return (
    <div className="library-page">
      <header className="library-page-heading"><p className="eyebrow">TU MÚSICA, A TU MANERA</p><h1>Mi Biblioteca</h1><p>Guarda un momento, reúne tus descubrimientos y vuelve cuando quieras.</p></header>
      {/* Header */}
      {/* Tabs */}
      <div className="library-navigation" aria-label="Secciones de la biblioteca">
        {(['waves', 'colecciones', 'favoritos', 'historial'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            aria-pressed={tab === t}
          >
            {t === 'waves' ? 'Waves guardadas' : t === 'colecciones' ? 'Colecciones' : t === 'favoritos' ? `Favoritos (${favoritos.length})` : `Historial (${historial.length})`}
          </button>
        ))}
      </div>
      {tab === 'waves' && <><SavedWaveLibrary /><LibraryAccount /></>}
      {tab === 'colecciones' && <CollectionsLibrary />}

      {(tab === 'favoritos' || tab === 'historial') && <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-wave-text tracking-tight mb-1">
            {tab === 'favoritos' ? 'Tus favoritos' : 'Tu historial'}
          </h2>
          {tab === 'favoritos' && favoritos.length > 0 && (
            <p className="text-xs text-wave-muted">
              {favoritos.length} {favoritos.length === 1 ? 'canción' : 'canciones'}
              {totalDuracion > 0 && ` · ${horas > 0 ? `${horas}h ` : ''}${minutos}m`}
            </p>
          )}
        </div>

        {tab === 'favoritos' && favoritos.length > 0 && (
          <div>
            {confirmLimpiar ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-wave-muted">¿Seguro?</span>
                <button
                  onClick={() => { limpiarFavoritos(); setConfirmLimpiar(false) }}
                  className="text-xs text-red-400 hover:text-red-300 transition-colors"
                >
                  Sí, limpiar
                </button>
                <button
                  onClick={() => setConfirmLimpiar(false)}
                  className="text-xs text-wave-muted hover:text-wave-text transition-colors"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmLimpiar(true)}
                className="text-xs text-wave-muted hover:text-wave-text transition-colors"
              >
                Limpiar todo
              </button>
            )}
          </div>
        )}
      </div>}

      {/* Lista de favoritos */}
      {tab === 'favoritos' && (favoritos.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 gap-4"
        >
          {/* Corazón vacío */}
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none"
            stroke="#A09BB5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 34s-14-9-14-18a8 8 0 0 1 14-5.3A8 8 0 0 1 34 16c0 9-14 18-14 18z" />
          </svg>
          <p className="text-sm text-wave-muted text-center">
            Aún no tienes favoritos.
          </p>
          <p className="text-xs text-wave-muted text-center opacity-60">
            Toca el corazón en el player para guardar canciones.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-0.5">
          <AnimatePresence>
            {favoritos.map((track, i) => (
              <TrackFavoritoRow
                key={track.id}
                track={track}
                index={i}
                onPlay={handlePlay}
                onEliminar={eliminarFavorito}
                isActive={state.currentTrack?.id === track.id}
              />
            ))}
          </AnimatePresence>
        </div>
      ))}
      {/* Historial */}
      {tab === 'historial' && (
        <div>
          {historial.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none"
                stroke="#A09BB5" strokeWidth="1.2" strokeLinecap="round">
                <circle cx="18" cy="18" r="14"/>
                <path d="M18 10v8l5 3"/>
              </svg>
              <p className="text-sm text-wave-muted">Sin historial todavía.</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {historial.map((entry, i) => {
                const wave = entry.waveId ? getWaveById(entry.waveId) : null
                const isActive = state.currentTrack?.id === entry.track.id
                return (
                  <motion.button
                    key={`${entry.track.id}-${entry.timestamp}`}
                    onClick={() => handlePlay(entry.track)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-wave-surface transition-colors group"
                  >
                    <div className="relative w-9 h-9 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated">
                      {entry.track.thumbnail && (
                        <Image src={entry.track.thumbnail} alt={entry.track.title}
                          fill className="object-cover" sizes="36px"/>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate"
                        style={{ color: isActive ? 'var(--wave-primary)' : undefined }}>
                        {entry.track.title}
                      </p>
                      <p className="text-[10px] text-wave-muted truncate">
                        {entry.track.channel}
                        {wave && <span style={{ color: wave.color.primary }}> · {wave.name}</span>}
                      </p>
                    </div>
                    <span className="text-[10px] text-wave-muted opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                      {new Date(entry.timestamp).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </motion.button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
