// === app/layout.tsx ===
import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import { PlayerProvider } from '@/context/PlayerContext'
import AppShell from '@/components/layout/AppShell'
import './globals.css'

// Plus Jakarta Sans — moderna, con carácter, reemplaza Clash Display
// sin necesidad de archivos locales
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
})

// Inter para UI general — ya incluida en el paquete de Google Fonts
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-sans',
  display: 'swap',
})

// JetBrains Mono — tiempos, duraciones, datos técnicos
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Wave.fm — Find your wave.',
  description: 'No eliges canciones. Entras a una wave. Música continua por mood y energía.',
  keywords: ['música', 'waves', 'lo-fi', 'mood music', 'playlist'],
  openGraph: {
    title: 'Wave.fm',
    description: 'Find your wave.',
    type: 'website',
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
      className={`${plusJakarta.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <PlayerProvider>
          <AppShell>{children}</AppShell>
        </PlayerProvider>
      </body>
    </html>
  )
}
