// === app/perfil/page.tsx ===
'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useMoodTracking } from '@/hooks/useMoodTracking'
import { useFavoritos } from '@/hooks/useFavoritos'
import { getWaveById } from '@/lib/waves'
import { formatTime } from '@/lib/utils'
import Image from 'next/image'

// Formatea segundos a "Xh Ym" legible
function fmtDur(s: number): string {
  s = Math.floor(s)
  if (s < 60) return `${s}s`
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

// Calcula racha de días consecutivos
function calcStreak(timestamps: number[]): number {
  if (!timestamps.length) return 0
  const days = [...new Set(timestamps.map(t =>
    new Date(t).toDateString()
  ))].map(d => new Date(d).getTime()).sort((a, b) => b - a)
  let streak = 1
  for (let i = 1; i < days.length; i++) {
    if ((days[i - 1] - days[i]) / 86400000 <= 1.1) streak++
    else break
  }
  return streak
}

// Tarjeta de métrica
function MetricCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-wave-surface rounded-xl p-4"
    >
      <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-1.5">
        {label}
      </p>
      <p className="font-display font-bold text-2xl text-wave-text tracking-tight leading-none">
        {value}
      </p>
      {sub && <p className="text-xs text-wave-muted mt-1">{sub}</p>}
    </motion.div>
  )
}

export default function PerfilPage() {
  const { readHistory } = useMoodTracking()
  const { favoritos } = useFavoritos()
  const entries = readHistory()

  const stats = useMemo(() => {
    const totalSegundos = entries.reduce((s, e) => s + e.duration, 0)
    const totalTracks = entries.reduce((s, e) => s + e.tracksPlayed, 0)
    const streak = calcStreak(entries.map(e => e.timestamp))

    // Wave favorita por tiempo
    const tiempoPorWave: Record<string, number> = {}
    for (const e of entries) {
      tiempoPorWave[e.waveId] = (tiempoPorWave[e.waveId] ?? 0) + e.duration
    }
    const waveTopId = Object.entries(tiempoPorWave)
      .sort(([, a], [, b]) => b - a)[0]?.[0]
    const waveFavorita = waveTopId ? getWaveById(waveTopId) : null

    // Distribución por hora del día
    const porHora = Array(24).fill(0) as number[]
    for (const e of entries) {
      porHora[new Date(e.timestamp).getHours()] += e.duration
    }
    const maxHora = Math.max(...porHora, 1)

    // Top artistas desde favoritos
    const artistCount: Record<string, number> = {}
    for (const t of favoritos) {
      artistCount[t.channel] = (artistCount[t.channel] ?? 0) + 1
    }
    const topArtistas = Object.entries(artistCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)

    // Top waves por sesiones
    const sesionesPorWave: Record<string, number> = {}
    for (const e of entries) {
      sesionesPorWave[e.waveId] = (sesionesPorWave[e.waveId] ?? 0) + 1
    }
    const topWaves = Object.entries(sesionesPorWave)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id, count]) => ({ wave: getWaveById(id), count }))
      .filter(x => x.wave)

    return {
      totalSegundos, totalTracks, streak,
      waveFavorita, porHora, maxHora,
      topArtistas, topWaves,
      sesionesTotales: entries.length,
    }
  }, [entries, favoritos])

  const sinDatos = entries.length === 0 && favoritos.length === 0

  return (
    <div className="px-6 py-7 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
          style={{ backgroundColor: 'var(--wave-primary)' }}
        >
          ♪
        </div>
        <div>
          <h1 className="font-display font-bold text-xl text-wave-text tracking-tight">
            Mi escucha
          </h1>
          <p className="text-xs text-wave-muted">
            {favoritos.length} favoritos · {stats.sesionesTotales} sesiones
          </p>
        </div>
      </div>

      {sinDatos ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none"
            stroke="#A09BB5" strokeWidth="1.2" strokeLinecap="round">
            <circle cx="20" cy="20" r="16"/>
            <path d="M13 20h14M20 13v14"/>
          </svg>
          <p className="text-sm text-wave-muted">Aún no hay estadísticas.</p>
          <p className="text-xs text-wave-muted opacity-60 text-center">
            Tus datos se guardan en este dispositivo. Las estadísticas de tiempo corresponden a las waves. Los videos por enlace quedan en el historial.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Métricas principales */}
          <div>
            <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
              Tus waves en números
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MetricCard
                label="Tiempo en waves"
                value={fmtDur(stats.totalSegundos)}
              />
              <MetricCard
                label="Racha"
                value={`${stats.streak}`}
                sub={stats.streak === 1 ? 'día' : 'días seguidos'}
              />
              <MetricCard
                label="Tracks"
                value={`${stats.totalTracks}`}
                sub="reproducidos"
              />
              <MetricCard
                label="Favoritos"
                value={`${favoritos.length}`}
                sub="guardados"
              />
            </div>
          </div>

          {/* Wave favorita */}
          {stats.waveFavorita && (
            <div>
              <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
                Tu wave favorita
              </p>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl p-4 flex items-center justify-between"
                style={{
                  background: stats.waveFavorita.gradient,
                  border: `0.5px solid ${stats.waveFavorita.color.primary}33`,
                }}
              >
                <div>
                  <p className="font-display font-bold text-lg"
                    style={{ color: stats.waveFavorita.color.secondary }}>
                    {stats.waveFavorita.name}
                  </p>
                  <p className="text-xs mt-0.5"
                    style={{ color: stats.waveFavorita.color.primary, opacity: 0.7 }}>
                    {stats.waveFavorita.tagline}
                  </p>
                </div>
                <p className="font-mono text-xs"
                  style={{ color: stats.waveFavorita.color.primary, opacity: 0.6 }}>
                  {fmtDur(Object.entries(
                    entries.reduce((acc, e) => {
                      if (e.waveId === stats.waveFavorita!.id)
                        acc[e.waveId] = (acc[e.waveId] ?? 0) + e.duration
                      return acc
                    }, {} as Record<string, number>)
                  )[0]?.[1] ?? 0)}
                </p>
              </motion.div>
            </div>
          )}

          {/* Top waves */}
          {stats.topWaves.length > 0 && (
            <div>
              <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
                Waves más escuchadas
              </p>
              <div className="space-y-2">
                {stats.topWaves.map(({ wave, count }, i) => (
                  <motion.div
                    key={wave!.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <span className="text-[11px] text-wave-muted font-mono w-4">{i + 1}</span>
                    <div
                      className="flex-1 h-7 rounded-lg flex items-center px-3"
                      style={{
                        background: wave!.gradient,
                        border: `0.5px solid ${wave!.color.primary}25`,
                      }}
                    >
                      <span className="text-xs font-medium"
                        style={{ color: wave!.color.secondary }}>
                        {wave!.name}
                      </span>
                    </div>
                    <span className="text-xs text-wave-muted font-mono w-16 text-right">
                      {count} {count === 1 ? 'sesión' : 'sesiones'}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Distribución por hora */}
          {stats.totalSegundos > 0 && (
            <div>
              <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
                A qué hora escuchas
              </p>
              <div className="flex items-end gap-px" style={{ height: 48 }}>
                {stats.porHora.map((val, h) => (
                  <div
                    key={h}
                    className="flex-1 rounded-sm transition-all duration-500"
                    title={`${h}:00 — ${fmtDur(val)}`}
                    style={{
                      height: `${Math.max(4, (val / stats.maxHora) * 100)}%`,
                      backgroundColor: val > 0
                        ? 'var(--wave-primary)'
                        : '#1A1A28',
                      opacity: val > 0 ? 0.4 + (val / stats.maxHora) * 0.6 : 1,
                    }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-[9px] text-wave-muted font-mono">0h</span>
                <span className="text-[9px] text-wave-muted font-mono">12h</span>
                <span className="text-[9px] text-wave-muted font-mono">23h</span>
              </div>
            </div>
          )}

          {/* Top artistas desde favoritos */}
          {stats.topArtistas.length > 0 && (
            <div>
              <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
                Artistas en favoritos
              </p>
              <div className="space-y-1.5">
                {stats.topArtistas.map(([artist, count], i) => (
                  <motion.div
                    key={artist}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg bg-wave-surface"
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: 'var(--wave-primary)', opacity: 0.7 + i * 0.06 }}
                    >
                      {artist.charAt(0).toUpperCase()}
                    </div>
                    <span className="flex-1 text-sm text-wave-text truncate">{artist}</span>
                    <span className="text-xs text-wave-muted font-mono">
                      {count} {count === 1 ? 'canción' : 'canciones'}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Tracks favoritos recientes */}
          {favoritos.length > 0 && (
            <div>
              <p className="text-[10px] font-medium tracking-widest uppercase text-wave-muted mb-3">
                Últimos favoritos
              </p>
              <div className="space-y-1">
                {favoritos.slice(0, 5).map((track, i) => (
                  <motion.div
                    key={track.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-3 py-2"
                  >
                    <div className="relative w-8 h-8 rounded-md overflow-hidden flex-shrink-0 bg-wave-elevated">
                      {track.thumbnail && (
                        <Image src={track.thumbnail} alt={track.title}
                          fill className="object-cover" sizes="32px" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-wave-text truncate">{track.title}</p>
                      <p className="text-[11px] text-wave-muted truncate">{track.channel}</p>
                    </div>
                    {track.duration > 0 && (
                      <span className="text-[10px] text-wave-muted font-mono flex-shrink-0">
                        {formatTime(track.duration)}
                      </span>
                    )}
                  </motion.div>
                ))}
                {favoritos.length > 5 && (
                  <p className="text-xs text-wave-muted pt-1">
                    +{favoritos.length - 5} más en Biblioteca
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}