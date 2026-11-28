'use client'
import type { CSSProperties } from 'react'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime } from '@/lib/utils'
export default function ProgressBar() {
  const { state, seekTo } = usePlayer()
  const { currentTime, duration } = state
  return <div className="w-full"><div className="py-4"><input type="range" min={0} max={duration || 1} step={1} value={Math.min(currentTime, duration || 1)} disabled={!duration} onChange={event => seekTo(Number(event.target.value))} aria-label="Posición de reproducción" aria-valuetext={`${formatTime(currentTime)} de ${formatTime(duration)}`} className="w-full" style={{ '--range-progress': `${duration ? currentTime / duration * 100 : 0}%`, '--range-color': 'var(--wave-secondary)' } as CSSProperties} /></div><div className="flex justify-between mt-3 text-xs text-wave-muted font-mono"><span>{formatTime(currentTime)}</span><span>{duration ? formatTime(duration) : '—:—'}</span></div></div>
}
