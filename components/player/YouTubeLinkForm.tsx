'use client'
import { useEffect, useId, useRef, useState, FormEvent } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { usePlayer } from '@/context/PlayerContext'
import { apiGet } from '@/lib/api'
import { parseYouTubeLink } from '@/lib/youtube-link'
import { Track } from '@/types/wave'
export default function YouTubeLinkForm() {
  const inputId = useId()
  const [url, setUrl] = useState('')
  const [track, setTrack] = useState<Track | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const request = useRef<AbortController | null>(null)
  const { playSelection } = usePlayer()
  const router = useRouter()
  useEffect(() => () => request.current?.abort(), [])
  const change = (value: string) => {
    request.current?.abort()
    setUrl(value); setTrack(null); setError(null); setLoading(false)
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    request.current?.abort()
    setTrack(null); setError(null)
    if (!parseYouTubeLink(url)) { setLoading(false); setError('Pega el enlace HTTPS de un video de YouTube. Las playlists y los canales no son videos.'); return }
    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    try {
      const data = await apiGet<{ track: Track }>(`/api/video?${new URLSearchParams({ url: url.trim() })}`, controller.signal)
      if (!controller.signal.aborted) setTrack(data.track)
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : 'No se pudo comprobar el enlace.')
    } finally { if (!controller.signal.aborted) setLoading(false) }
  }
  return <section id="youtube-link" className="link-card" aria-labelledby={`${inputId}-heading`}>
    <p className="eyebrow">ELIGE TU PRÓXIMO VIDEO</p>
    <h2 id={`${inputId}-heading`}>¿Ya tienes un enlace?</h2>
    <p>Pega un video público de YouTube. Se abrirá aquí con sus controles habituales.</p>
    <form onSubmit={submit} aria-busy={loading}>
      <label htmlFor={inputId}>Enlace de YouTube</label>
      <div className="link-input-row"><input id={inputId} type="url" value={url} onChange={event => change(event.target.value)} placeholder="https://www.youtube.com/watch?v=…" required maxLength={2048} aria-invalid={!!error} aria-describedby={`${inputId}-help${error ? ` ${inputId}-error` : ''}`} /><button className="action-button" type="submit" disabled={loading}>{loading ? 'Comprobando…' : 'Comprobar enlace'}</button></div>
      <p id={`${inputId}-help`} className="link-help">Esta opción no necesita la clave de búsqueda. La disponibilidad del video depende de YouTube.</p>
    </form>
    {error && <p id={`${inputId}-error`} className="link-error" role="alert">{error}</p>}
    {track && <div className="link-preview" role="status"><div className="relative w-16 h-12 flex-shrink-0 overflow-hidden rounded-lg"><Image src={track.thumbnail} alt="" fill sizes="64px" className="object-cover" /></div><div className="min-w-0 flex-1"><h3>{track.title}</h3><p>{track.channel}</p></div><button className="action-button" onClick={() => { playSelection([track]); router.push('/reproductor') }}>Reproducir video</button></div>}
  </section>
}
