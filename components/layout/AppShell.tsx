 'use client'
import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { usePlayer } from '@/context/PlayerContext'
import { useYouTubePlayer } from '@/hooks/useYouTubePlayer'
import { useListeningRecorder } from '@/hooks/useListeningRecorder'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useMediaSession } from '@/hooks/useMediaSession'
import { ToastProvider } from '@/components/ui/ToastSystem'
import { useWaveQueue } from '@/hooks/useWaveQueue'
import { applyWaveColors } from '@/lib/utils'
import { PERSONAL_SELECTION_VIEW } from '@/lib/waves'
import MiniPlayer from './MiniPlayer'
import TopbarSearch from './TopbarSearch'
import { useCheckpointRecorder } from '@/hooks/useWaveCheckpoints'
import { usePersonalSessionRecorder } from '@/hooks/usePersonalSession'
import { CollectionPickerProvider } from '@/context/CollectionPickerContext'
function IconGrid() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <rect x="1" y="1" width="5" height="5" rx="1" />
      <rect x="8" y="1" width="5" height="5" rx="1" />
      <rect x="1" y="8" width="5" height="5" rx="1" />
      <rect x="8" y="8" width="5" height="5" rx="1" />
    </svg>
  )
}

function IconCompass() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7" cy="7" r="6" />
      <path d="M9.5 4.5L8 8l-3.5 1.5L6 6l3.5-1.5z" />
    </svg>
  )
}

function IconLibrary() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d="M2 2v10M5 2v10M8 2l3 10M11 4l-3 8" />
    </svg>
  )
}

function IconChart() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 11l3-4 3 2 3-5 3 3" />
    </svg>
  )
}

function IconUser() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7" cy="4.5" r="2.5" />
      <path d="M1.5 12.5c0-2.5 2.5-4 5.5-4s5.5 1.5 5.5 4" />
    </svg>
  )
}

const NAV_ITEMS = [
  { href: '/',           label: 'Inicio',     icon: IconGrid },
  { href: '/explorar',   label: 'Explorar',   icon: IconCompass },
  { href: '/biblioteca', label: 'Biblioteca', icon: IconLibrary },
  { href: '/charts',     label: 'Géneros',     icon: IconChart },
  { href: '/perfil',     label: 'Mi escucha',     icon: IconUser },
] as const

function AudioEngine() {
  useYouTubePlayer()
  useCheckpointRecorder()
  usePersonalSessionRecorder()
  useListeningRecorder()
  useKeyboardShortcuts()
  useMediaSession()
  return null
}
function VideoDock() {
  const { state, resume, retry, nextTrack } = usePlayer()
  const { queueWarning, extendQueue } = useWaveQueue()
  if (!state.currentTrack) return null
  return <aside className="video-dock" aria-label="Video y estado de reproducción">
    <div className="flex items-center justify-between mb-3"><span className="eyebrow">Video · YouTube</span><span className="status-dot" data-playing={state.isPlaying} /></div>
    <div id="yt-player" className="youtube-host" />
    <div className="playback-status" role="status" aria-live="polite">
      {state.playbackError ? <><p>{state.playbackError}</p><div className="flex gap-2 mt-3"><button className="action-button" onClick={retry}>Reintentar video</button><button className="quiet-button" onClick={nextTrack}>Siguiente</button></div></> : state.autoplayBlocked ? <><p>El navegador necesita tu permiso para comenzar.</p><button className="action-button mt-3" onClick={resume}>Reproducir ahora</button></> : <p>{state.isPlaying ? 'Reproduciendo desde YouTube' : state.isLoading ? 'Conectando con YouTube…' : 'En pausa · Pulsa reproducir para continuar'}</p>}
    </div>
    {queueWarning && <div className="queue-warning"><p>{queueWarning}</p><button className="quiet-button" onClick={extendQueue}>Buscar más canciones</button></div>}
    <p className="video-note">La disponibilidad y los anuncios dependen de YouTube.</p>
  </aside>
}
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { state } = usePlayer()
  useEffect(() => { applyWaveColors(state.activeWave?.color ?? PERSONAL_SELECTION_VIEW.color) }, [state.activeWave])
  return <MotionConfig reducedMotion="user"><ToastProvider><CollectionPickerProvider>
    <div className="app-shell">
      <AudioEngine />
      <a href="#main-content" className="skip-link">Ir al contenido</a>
      <aside className="sidebar">
        <Link href="/" className="brand" aria-label="Wave.fm, inicio">wave<span>.</span>fm<span className="brand-frequency">MUSIC FOR YOUR MOMENT</span></Link>
        <nav aria-label="Navegación principal">{NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={active ? 'nav-link active' : 'nav-link'}><Icon /><span>{label}</span></Link>
        })}</nav>
        <div className="sidebar-note"><span className="status-dot" /><p>Tu música, tu momento.</p><small>Favoritos y estadísticas guardados en este dispositivo.</small></div>
      </aside>
      <div className="app-body">
        <header className="topbar"><TopbarSearch /><Link href="/perfil" className="local-profile" aria-label="Ver mi escucha local">Local <span>↗</span></Link></header>
        <div className="workspace">
          <main id="main-content" className="page-content" tabIndex={-1}>{children}</main>
          <VideoDock />
        </div>
        {state.currentTrack && !pathname.startsWith('/wave/') && pathname !== '/reproductor' && <MiniPlayer />}
      </div>
    </div>
  </CollectionPickerProvider></ToastProvider></MotionConfig>
}
