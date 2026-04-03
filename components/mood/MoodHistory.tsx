// === components/mood/MoodHistory.tsx ===
// Historial de waves escuchadas — datos privados de localStorage.
// Muestra: wave favorita, tiempo total, racha de días, distribución por hora.

'use client'

import { useMemo } from 'react'
import { useMoodTracking } from '@/hooks/useMoodTracking'
import { getWaveById, WAVES } from '@/lib/waves'
import { MoodEntry } from '@/types/wave'

// Formatea segundos a "Xh Ym"
function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

// Calcula cuántos días consecutivos hubo actividad
function calcStreak(entries: MoodEntry[]): number {
  if (entries.length === 0) return 0
  const days = new Set(
    entries.map((e) => new Date(e.timestamp).toDateString())
  )
  const sorted = Array.from(days)
    .map((d) => new Date(d).getTime())
    .sort((a, b) => b - a)

  let streak = 1
  for (let i = 1; i < sorted.length; i++) {
    const diff = (sorted[i - 1] - sorted[i]) / (1000 * 60 * 60 * 24)
    if (diff <= 1.1) streak++
    else break
  }
  return streak
}

export default function MoodHistory() {
  const { readHistory } = useMoodTracking()
  const entries = readHistory()

  const stats = useMemo(() => {
    if (entries.length === 0) return null

    // Wave más escuchada (por tiempo total)
    const timeByWave: Record<string, number> = {}
    let totalSeconds = 0

    for (const entry of entries) {
      timeByWave[entry.waveId] = (timeByWave[entry.waveId] ?? 0) + entry.duration
      totalSeconds += entry.duration
    }

    const favoriteWaveId = Object.entries(timeByWave).sort(
      ([, a], [, b]) => b - a
    )[0]?.[0]

    const favoriteWave = favoriteWaveId ? getWaveById(favoriteWaveId) : null

    // Distribución por hora del día
    const hourBuckets = Array(24).fill(0) as number[]
    for (const entry of entries) {
      const hour = new Date(entry.timestamp).getHours()
      hourBuckets[hour] += entry.duration
    }
    const maxHourVal = Math.max(...hourBuckets, 1)

    return {
      totalSeconds,
      favoriteWave,
      streak: calcStreak(entries),
      hourBuckets,
      maxHourVal,
      totalTracks: entries.reduce((s, e) => s + e.tracksPlayed, 0),
    }
  }, [entries])

  if (!stats) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-wave-muted">
          Aún no hay historial. Entra a tu primera wave.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Métricas principales */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-wave-surface rounded-xl p-4">
          <p className="text-[10px] text-wave-muted uppercase tracking-widest mb-1">
            Tiempo total
          </p>
          <p className="font-display font-semibold text-xl text-wave-text">
            {formatDuration(stats.totalSeconds)}
          </p>
        </div>
        <div className="bg-wave-surface rounded-xl p-4">
          <p className="text-[10px] text-wave-muted uppercase tracking-widest mb-1">
            Racha
          </p>
          <p className="font-display font-semibold text-xl text-wave-text">
            {stats.streak} {stats.streak === 1 ? 'día' : 'días'}
          </p>
        </div>
        <div className="bg-wave-surface rounded-xl p-4">
          <p className="text-[10px] text-wave-muted uppercase tracking-widest mb-1">
            Tracks
          </p>
          <p className="font-display font-semibold text-xl text-wave-text">
            {stats.totalTracks}
          </p>
        </div>
      </div>

      {/* Wave favorita */}
      {stats.favoriteWave && (
        <div>
          <p className="text-[10px] text-wave-muted uppercase tracking-widest mb-3">
            Tu wave favorita
          </p>
          <div
            className="rounded-xl p-4 flex items-center gap-3"
            style={{
              background: stats.favoriteWave.gradient,
              border: `0.5px solid ${stats.favoriteWave.color.primary}33`,
            }}
          >
            <div>
              <p
                className="font-display font-semibold text-base"
                style={{ color: stats.favoriteWave.color.secondary }}
              >
                {stats.favoriteWave.name}
              </p>
              <p
                className="text-xs"
                style={{ color: stats.favoriteWave.color.primary, opacity: 0.7 }}
              >
                {stats.favoriteWave.tagline}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Distribución por hora del día */}
      <div>
        <p className="text-[10px] text-wave-muted uppercase tracking-widest mb-4">
          Tu sonido por hora del día
        </p>
        <div className="flex items-end gap-0.5" style={{ height: 48 }}>
          {stats.hourBuckets.map((val, hour) => (
            <div
              key={hour}
              className="flex-1 rounded-sm transition-all duration-500"
              style={{
                height: `${Math.max(4, (val / stats.maxHourVal) * 100)}%`,
                backgroundColor:
                  val > 0 ? 'var(--wave-primary)' : '#1A1A28',
                opacity: val > 0 ? 0.7 + (val / stats.maxHourVal) * 0.3 : 1,
              }}
              title={`${hour}:00 — ${formatDuration(val)}`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[9px] text-wave-muted font-mono">0h</span>
          <span className="text-[9px] text-wave-muted font-mono">12h</span>
          <span className="text-[9px] text-wave-muted font-mono">23h</span>
        </div>
      </div>
    </div>
  )
}
