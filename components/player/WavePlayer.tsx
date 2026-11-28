'use client'
import { useState } from 'react'
import Link from 'next/link'
import { PERSONAL_SELECTION_VIEW } from '@/lib/waves'
import { usePlayer } from '@/context/PlayerContext'
import PlayerControls from './PlayerControls'
import ProgressBar from './ProgressBar'
import VolumeControl from './VolumeControl'
import WaveAnimation from '@/components/ui/WaveAnimation'
import BotonFavorito from '@/components/ui/BotonFavorito'
import ColaReproduccion from './ColaReproduccion'
import PanelLetras from './PanelLetras'
export default function WavePlayer() {
  const { state } = usePlayer()
  const [queueOpen, setQueueOpen] = useState(false)
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const { currentTrack: track } = state
  const wave = state.activeWave ?? PERSONAL_SELECTION_VIEW
  if (!track) return null
  return <section className="wave-player" style={{ background: wave.gradient }}>
    <div className="player-heading"><Link className="quiet-button" href="/">← Waves</Link><span className="eyebrow">TU MOMENTO, EN MÚSICA</span></div>
    <div className="wave-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><span>{state.activeWave ? state.activeWave.energy.toString().padStart(2, '0') : '↗'}</span></div>
    <p className="eyebrow">{state.activeWave ? `${state.activeWave.mood} · Energía ${state.activeWave.energy}/5` : 'SELECCIÓN PERSONAL · YOUTUBE'}</p>
    <h1 className="wave-title">{wave.name}</h1><p className="wave-tagline">{wave.tagline}</p>
    <div className="now-playing"><div className="min-w-0"><p className="eyebrow">{state.isPlaying ? 'SONANDO AHORA' : state.isLoading ? 'CONECTANDO' : 'TU SELECCIÓN'}</p><h2>{track.title}</h2><p>{track.channel}</p></div><BotonFavorito track={track} primaryColor={wave.color.secondary} /></div>
    <WaveAnimation width={160} height={24} barCount={32} />
    <div className="player-control-panel"><ProgressBar /><PlayerControls size="lg" /><div className="player-options"><VolumeControl /><button className="quiet-button" onClick={() => setLyricsOpen(true)}>Letras</button><button className="quiet-button" onClick={() => setQueueOpen(true)}>Cola ({state.queue.length})</button></div></div>
    <ColaReproduccion open={queueOpen} onClose={() => setQueueOpen(false)} /><PanelLetras open={lyricsOpen} onClose={() => setLyricsOpen(false)} />
  </section>
}
