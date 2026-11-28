'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Wave } from '@/types/wave'
import { usePlayer } from '@/context/PlayerContext'
import { useWaveQueue } from '@/context/WaveQueueContext'
import { useSavedWaves } from '@/hooks/useSavedWaves'
import { useWaveCheckpoints } from '@/hooks/useWaveCheckpoints'
import { EditorialWave, editorialSelection, SessionOptions, sessionKey, waveHref } from '@/lib/wave-sessions'
import { formatTime } from '@/lib/utils'
import WaveArtwork from './WaveArtwork'

export default function WaveStudio({ wave, profile, initialOptions }: { wave: Wave; profile: EditorialWave; initialOptions: SessionOptions }) {
  const [options, setOptions] = useState(initialOptions)
  const [name, setName] = useState(wave.name)
  const [nameEdited, setNameEdited] = useState(false)
  const [message, setMessage] = useState('')
  const [shareLink, setShareLink] = useState('')
  const startRequested = useRef(false)
  const { state } = usePlayer()
  const { enterWave, loadingWaveId, error, session } = useWaveQueue()
  const { saved, save } = useSavedWaves()
  const checkpoints = useWaveCheckpoints()
  const key = sessionKey(wave.id, options)
  const checkpoint = checkpoints.find(item => sessionKey(item.waveId, item.options) === key)
  const isSaved = saved.some(item => item.id === key)
  const savedName = saved.find(item => item.id === key)?.name
  useEffect(() => { if (!nameEdited) setName(savedName ?? wave.name) }, [nameEdited, savedName, wave.name])
  const active = state.activeWave?.id === wave.id && !!state.currentTrack
  const changed = active && session && sessionKey(session.waveId, session.options) !== key
  const count = editorialSelection(profile, options).length
  const loading = loadingWaveId === wave.id
  useEffect(() => {
    if (!startRequested.current || loading) return
    startRequested.current = false
    if (active && !error) {
      document.getElementById('main-content')?.scrollTo({ top: 0 })
      document.querySelector<HTMLElement>('.workspace')?.scrollTo({ top: 0 })
    }
  }, [active, loading, error])
  const start = (resume?: { trackId: string; seconds: number }) => {
    startRequested.current = true
    void enterWave(wave.id, true, options, resume)
  }
  const share = async () => {
    const link = `${window.location.origin}${waveHref(wave.id, options)}`
    setShareLink(link)
    try { await navigator.clipboard.writeText(link); setMessage('Enlace copiado. Comparte esta selección y sus ajustes.') }
    catch { setMessage('Puedes copiar el enlace que aparece debajo.') }
  }
  const actions = <div className="studio-actions"><button disabled={loading} className="action-button" onClick={() => start()}>{loading ? 'Preparando selección…' : changed ? 'Aplicar y empezar' : active ? 'Volver al inicio' : 'Entrar en la wave'}</button>
    {checkpoint && <button disabled={loading} className="quiet-button" onClick={() => start(checkpoint)}>Retomar en {formatTime(checkpoint.seconds)}</button>}
    <button className="quiet-button" onClick={() => void share()}>Compartir wave</button></div>
  return <section className={`wave-studio ${active ? 'is-active' : ''}`} aria-label="Configurar sesión" style={{ '--studio-color': wave.color.primary } as React.CSSProperties}>
    {!active && <div className="studio-intro"><div className="studio-art"><WaveArtwork wave={wave} /></div><div><p className="eyebrow">SELECCIÓN EDITORIAL · YOUTUBE</p><h1>{wave.name}</h1><p>{profile.description}</p><span className="studio-texture">{profile.texture}</span>{actions}</div></div>}
    <div className="studio-settings"><div><h2>Afina tu wave</h2><p>Cambia el punto de partida y elige las voces.</p></div>
      <fieldset><legend>Voces</legend><div className="segmented">{([{ value: 'all', label: 'Selección completa' }, { value: 'instrumental', label: 'Sin voces' }] as const).map(item => <button key={item.value} aria-pressed={options.vocals === item.value} onClick={() => setOptions({ ...options, vocals: item.value })}>{item.label}</button>)}</div></fieldset>
      <fieldset><legend>Punto de partida</legend><div className="segmented">{([0, 1, 2] as const).map((entry, index) => <button key={entry} aria-pressed={options.entry === entry} onClick={() => setOptions({ ...options, entry })}>{['Original', 'Alternativo', 'Otro inicio'][index]}</button>)}</div></fieldset>
      <p className="studio-caption">{count} {count === 1 ? 'video seleccionado' : 'videos seleccionados'} · Recorrido finito, sin repeticiones automáticas.</p>
      {active && actions}
      {changed && <p className="studio-caption">Tus cambios se aplicarán al empezar de nuevo.</p>}
      {error && <div className="studio-error" role="alert"><p>{error}</p><Link href="/reproductor#youtube-link">Abrir otro enlace de YouTube</Link></div>}
      <form className="studio-save" onSubmit={event => { event.preventDefault(); const persisted = save(wave.id, name, options); setMessage(persisted ? 'Wave guardada en tu biblioteca de este dispositivo.' : 'El navegador no permite guardar datos. Tu wave se conserva solo mientras esta pestaña siga abierta.') }}><label htmlFor="wave-name">Nombre en tu biblioteca</label><div><input id="wave-name" value={name} onChange={event => { setNameEdited(true); setName(event.target.value) }} required maxLength={80} placeholder="Mi wave" /><button className="quiet-button" disabled={!name.trim()}>{isSaved ? 'Actualizar wave' : 'Guardar wave'}</button></div></form>
      {shareLink && <div className="share-output"><label htmlFor="share-wave">Enlace a esta selección</label><input id="share-wave" readOnly value={shareLink} onFocus={event => event.target.select()} /></div>}
      <p className="studio-message" role="status">{message}</p>
    </div>
  </section>
}
