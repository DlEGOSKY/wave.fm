'use client'
import { usePlayer } from '@/context/PlayerContext'
import WavePlayer from '@/components/player/WavePlayer'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
export default function PlayerPage() {
  const { state } = usePlayer()
  if (state.currentTrack) return <><WavePlayer /><div className="p-5"><YouTubeLinkForm /></div></>
  return <div className="px-6 py-7 max-w-3xl"><h1 className="font-display text-3xl font-bold mb-3">Tu reproductor</h1><p className="text-sm text-wave-muted mb-6">Empieza con un enlace de YouTube o elige una wave desde el inicio.</p><YouTubeLinkForm /></div>
}
