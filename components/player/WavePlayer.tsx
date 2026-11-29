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
import WaveArtwork from '@/components/waves/WaveArtwork'
import AddToCollectionButton from '@/components/ui/AddToCollectionButton'
export default function WavePlayer() {
  const { state } = usePlayer()
  const [queueOpen, setQueueOpen] = useState(false)
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const { currentTrack: track } = state
  const wave = state.activeWave ?? PERSONAL_SELECTION_VIEW
  if (!track) return null
  return <section className="wave-player" style={{ background: wave.gradient }}>
    <div className="player-heading"><Link className="quiet-button" href="/">← Waves</Link><span className="eyebrow">TU MOMENTO, EN MÚSICA</span></div>
    <div className="player-identity"><div className="player-artwork"><WaveArtwork wave={wave} /></div><div><p className="eyebrow">{state.activeWave ? `${state.activeWave.mood} · Energía ${state.activeWave.energy}/5` : 'SELECCIÓN PERSONAL · YOUTUBE'}</p><h1 className="wave-title">{wave.name}</h1><p className="wave-tagline">Video {state.currentIndex + 1} de {state.queue.length} · Tu recorrido</p></div></div>
    <div className="now-playing"><div className="min-w-0"><p className="eyebrow">{state.isPlaying ? 'SONANDO AHORA' : state.isLoading ? 'CONECTANDO' : 'TU SELECCIÓN'}</p><h2>{track.title}</h2><p>{track.channel}</p></div><BotonFavorito track={track} primaryColor={wave.color.secondary} /></div>
    <WaveAnimation width={160} height={24} barCount={32} />
    <div className="player-collection-action"><AddToCollectionButton track={track} artworkId={state.activeWave?.id} showLabel /></div>
    <div className="player-control-panel"><ProgressBar /><PlayerControls size="lg" /><div className="player-options"><VolumeControl /><button className="quiet-button" onClick={event => { event.currentTarget.focus(); setLyricsOpen(true) }}>Letras</button><button className="quiet-button" onClick={event => { event.currentTarget.focus(); setQueueOpen(true) }}>Cola ({state.queue.length})</button></div></div>
    <details className="player-shortcuts"><summary>Atajos de teclado</summary><dl><div><dt><kbd>Espacio</kbd></dt><dd>Reproducir / pausar</dd></div><div><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Anterior / siguiente</dd></div><div><dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Volumen</dd></div><div><dt><kbd>M</kbd> / <kbd>F</kbd></dt><dd>Silenciar / favorito</dd></div></dl></details>
    <ColaReproduccion open={queueOpen} onClose={() => setQueueOpen(false)} /><PanelLetras open={lyricsOpen} onClose={() => setLyricsOpen(false)} />
  </section>
}
