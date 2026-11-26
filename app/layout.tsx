// === app/layout.tsx ===
import type { Metadata } from 'next'
import { WaveQueueProvider } from '@/context/WaveQueueContext'
import { PlayerProvider } from '@/context/PlayerContext'
import AppShell from '@/components/layout/AppShell'
import './globals.css'
import type { Viewport } from 'next'

export const viewport: Viewport = {
  themeColor: '#060608',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Wave.fm — Find your wave.',
  description: 'No eliges canciones. Entras a una wave. Música continua por mood y energía.',
  keywords: ['música', 'waves', 'lo-fi', 'mood music', 'playlist'],
  manifest: '/manifest.webmanifest',

  openGraph: {
    title: 'Wave.fm',
    description: 'Find your wave.',
    type: 'website',
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/icon-192.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="es"
      className="font-sans"
    >
      <body>
        <PlayerProvider>
          <WaveQueueProvider><AppShell>{children}</AppShell></WaveQueueProvider>
        </PlayerProvider>
      </body>
    </html>
  )
}
