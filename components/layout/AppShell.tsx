// === components/layout/AppShell.tsx ===
// ACTUALIZADO — agrega AudioEngine (hooks de audio) y el div #yt-player oculto.
// El div #yt-player es donde YouTube IFrame Player renderiza el video.
// Está posicionado fuera de pantalla — presente en el DOM pero invisible.

'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { usePlayer } from '@/context/PlayerContext'
import { useYouTubePlayer } from '@/hooks/useYouTubePlayer'
import { useAutoTransition } from '@/hooks/useAutoTransition'
import { useMoodTracking } from '@/hooks/useMoodTracking'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useHistorial } from '@/hooks/useHistorial'
import { useMediaSession } from '@/hooks/useMediaSession'
import { useCrossfade } from '@/hooks/useCrossfade'
import { ToastProvider } from '@/components/ui/ToastSystem'
import MiniPlayer from './MiniPlayer'
import TopbarSearch from './TopbarSearch'
import AutoplayOverlay from '@/components/ui/AutoplayOverlay'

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
  { href: '/charts',     label: 'Charts',     icon: IconChart },
  { href: '/perfil',     label: 'Perfil',     icon: IconUser },
] as const

// AudioEngine monta los hooks de audio en el AppShell.
// Separado en su propio componente para que los hooks tengan
// acceso garantizado al PlayerContext que viene del layout raíz.
// No renderiza nada — solo efectos.
function AudioEngine() {
  useYouTubePlayer()
  useAutoTransition()
  useMoodTracking()
  useKeyboardShortcuts()
  useHistorial()
  useMediaSession()     // controles en pantalla bloqueada y notificaciones
  useCrossfade()        // fade in/out suave entre canciones
  return null
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { state } = usePlayer()
  const ytScriptLoaded = useRef(false)

  // Carga el script de YouTube IFrame API una sola vez al montar el AppShell
  useEffect(() => {
    if (ytScriptLoaded.current) return
    ytScriptLoaded.current = true

    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.async = true
    document.head.appendChild(script)
  }, [])

  const isPlayerPage = pathname.startsWith('/wave/')
  const showMiniPlayer = state.currentTrack !== null && !isPlayerPage

  return (
    <ToastProvider>
    <div className="flex h-screen overflow-hidden bg-wave-bg">
      {/* Motor de audio — nunca se desmonta */}
      <AudioEngine />

      {/* Overlay de autoplay móvil — un solo tap desbloquea el audio */}
      <AutoplayOverlay onUnlock={() => {}} />

      {/*
        Div oculto donde YouTube IFrame Player renderiza el video.
        Posicionado fuera de pantalla con fixed — el elemento existe
        en el DOM pero no ocupa espacio ni es visible.
        YouTube requiere que este div exista antes de crear YT.Player.
      */}
      <div
        id="yt-player"
        style={{
          position: 'fixed',
          top: '-9999px',
          left: '-9999px',
          width: '1px',
          height: '1px',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />

      {/* Sidebar fija — nunca se desmonta */}
      <aside className="flex flex-col w-44 flex-shrink-0 bg-[#060608] border-r border-wave-border">
        <div className="px-5 py-6">
          <Link href="/" className="block">
            <span className="font-display text-base font-semibold tracking-tight text-wave-text">
              wave<span className="wave-text-primary">.</span>fm
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={`
                  flex items-center gap-2.5 px-3 py-2 rounded-md text-xs transition-all duration-150
                  ${isActive
                    ? 'text-wave-text bg-wave-elevated'
                    : 'text-wave-muted hover:text-wave-text hover:bg-wave-surface'
                  }
                `}
              >
                <span
                  className={`w-0.5 h-3.5 rounded-full transition-all duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={isActive ? { backgroundColor: 'var(--wave-primary)' } : {}}
                />
                <Icon />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="px-4 py-4 border-t border-wave-border">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0"
              style={{ backgroundColor: 'var(--wave-primary)' }}
            >
              JR
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-wave-text truncate">Juan R.</p>
              <p className="text-[10px] text-wave-muted">Plan Libre</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Área principal: topbar + contenido + mini-player */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="flex items-center gap-4 h-14 px-6 border-b border-wave-border flex-shrink-0 bg-[#07070C]">
          <TopbarSearch />
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white flex-shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--wave-primary)' }}
            onClick={() => {}}
          >
            JR
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

        {showMiniPlayer && <MiniPlayer />}
      </div>
    </div>
    </ToastProvider>
  )
}