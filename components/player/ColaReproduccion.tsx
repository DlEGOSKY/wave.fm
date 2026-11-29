'use client'
import { useRef, useEffect, useLayoutEffect, useState } from 'react'
import Image from 'next/image'
import { useDialogFocus } from '@/hooks/useDialogFocus'
import { motion, AnimatePresence } from 'framer-motion'
import { usePlayer } from '@/context/PlayerContext'
import { formatTime } from '@/lib/utils'
import BotonFavorito from '@/components/ui/BotonFavorito'
import { useCollections } from '@/hooks/useCollections'
import { getEditorialWave } from '@/lib/wave-sessions'

export default function ColaReproduccion({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useDialogFocus(open, onClose)
  const { state, playTrack, dispatch } = usePlayer()
  const { queue, currentTrack, activeWave, currentIndex } = state
  const activeRef = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<{ id: string; direction: 'up' | 'down' } | null>(null)
  const [message, setMessage] = useState('')
  const [saveOpen, setSaveOpen] = useState(false)
  const [collectionName, setCollectionName] = useState('')
  const { create } = useCollections()
  const saveInput = useRef<HTMLInputElement>(null)
  const saveButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (open && saveOpen) saveInput.current?.focus() }, [open, saveOpen])
  useEffect(() => { if (open) { activeRef.current?.scrollIntoView({ block: 'nearest' }); setMessage('') } }, [open])
  useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target) return
    pendingFocus.current = null
    const row = panelRef.current?.querySelector(`[data-track-id="${CSS.escape(target.id)}"]`)
    const button = row?.querySelector<HTMLButtonElement>(`[data-direction="${target.direction}"]`)
    // WebKit may drop focus when a keyed row moves. At an edge, use the
    // remaining enabled control so keyboard users can continue ordering.
    const enabled = button?.disabled ? row?.querySelector<HTMLButtonElement>('.queue-move:not(:disabled)') : button
    enabled?.focus()
  }, [queue, panelRef])
  const move = (id: string, title: string, toIndex: number, direction: 'up' | 'down') => {
    pendingFocus.current = { id, direction }
    dispatch({ type: 'MOVE_QUEUED_TRACK', payload: { id, toIndex } })
    setMessage(`${title}, posición ${toIndex + 1} de ${queue.length}.`)
  }
  return <AnimatePresence>{open && <>
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/60" onClick={onClose} />
    <motion.div ref={panelRef} role="dialog" aria-modal="true" aria-label="Cola de reproducción" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }} className="queue-panel">
      <header className="queue-heading"><div><p className="eyebrow">A TU MANERA</p><h2>Tu recorrido</h2><p>{activeWave?.name ?? 'Selección personal'} · {queue.length} videos</p></div><button onClick={onClose} aria-label="Cerrar cola" className="quiet-button">✕</button></header>
      <p className="queue-help">Cambia el orden con las flechas. Conservas el video y el punto de escucha actuales.{state.isShuffle && ' Al ordenar, se desactiva el modo aleatorio.'}</p>
      <ol className="queue-list">{queue.length ? queue.map((track, index) => {
        const isActive = track.id === currentTrack?.id
        return <li key={track.id} className="queue-item" data-active={isActive} data-track-id={track.id}>
          <div className="queue-track-row"><button ref={isActive ? activeRef : null} onClick={() => { setMessage(''); playTrack(track) }} className="queue-select" aria-label={`Reproducir ${track.title}`} aria-current={isActive ? 'true' : undefined}>
            <span className="queue-number" aria-hidden="true">{isActive ? state.isPlaying ? '♫' : 'Ⅱ' : String(index + 1).padStart(2, '0')}</span>
            <span className="queue-thumbnail">{track.thumbnail && <Image src={track.thumbnail} alt="" fill className="object-cover" sizes="40px" />}</span>
            <span className="queue-track-copy"><span>{track.title}</span><small>{track.channel}</small></span>
          </button><BotonFavorito track={track} size="sm" primaryColor={activeWave?.color.secondary ?? '#d6e9ae'} /></div>
          <div className="queue-item-tools"><span>{isActive ? state.isPlaying ? 'Sonando ahora' : 'Video actual' : index < currentIndex ? 'Anterior' : 'A continuación'}{track.duration > 0 ? ` · ${formatTime(track.duration)}` : ''}</span><div><button className="queue-move" data-direction="up" aria-label={`Subir ${track.title}`} disabled={index === 0} onClick={() => move(track.id, track.title, index - 1, 'up')}>↑</button><button className="queue-move" data-direction="down" aria-label={`Bajar ${track.title}`} disabled={index === queue.length - 1} onClick={() => move(track.id, track.title, index + 1, 'down')}>↓</button></div></div>
        </li>
      }) : <li className="queue-empty">Tu cola está vacía. Elige una wave para empezar.</li>}</ol>
      <footer className="queue-footer"><p role="status" aria-live="polite">{message || (currentIndex >= 0 ? `Video ${currentIndex + 1} de ${queue.length} · ${queue.length - currentIndex - 1} por escuchar` : 'Tu siguiente selección empieza aquí.')}</p>
        <button ref={saveButton} className="quiet-button" disabled={!queue.length} onClick={() => { setCollectionName(activeWave?.name ?? 'Mi selección'); setSaveOpen(value => !value) }}>Guardar como colección</button>
        {saveOpen && <form className="queue-save" onSubmit={event => {
          event.preventDefault()
          const artworkId = activeWave && getEditorialWave(activeWave.id) ? activeWave.id : 'night-drive'
          const result = create(collectionName, artworkId, queue)
          setMessage(!result.ok ? result.message : result.persisted ? 'Colección guardada. Ábrela en Biblioteca → Colecciones.' : 'El navegador no permite guardar datos. La colección se conserva solo en esta pestaña.')
          if (result.ok) { setSaveOpen(false); saveButton.current?.focus() }
        }}><label htmlFor="queue-collection-name">Nombre de la colección</label><input ref={saveInput} id="queue-collection-name" value={collectionName} onChange={event => setCollectionName(event.target.value)} required maxLength={60} /><div><button className="action-button" disabled={!collectionName.trim()}>Guardar cola</button><button type="button" className="quiet-button" onClick={() => { setSaveOpen(false); saveButton.current?.focus() }}>Cancelar</button></div></form>}
      </footer>
    </motion.div>
  </>}</AnimatePresence>
}
