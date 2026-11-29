'use client'
import { usePlayer } from '@/context/PlayerContext'
import WavePlayer from '@/components/player/WavePlayer'
import YouTubeLinkForm from '@/components/player/YouTubeLinkForm'
import PersonalResume from '@/components/player/PersonalResume'
export default function PlayerPage() {
  const { state } = usePlayer()
  if (state.currentTrack) return <><WavePlayer /><div className="p-5"><YouTubeLinkForm /></div></>
  return <div className="player-start-page"><h1>Tu reproductor</h1><p className="player-start-intro">Retoma tu última selección o encuentra un nuevo recorrido.</p><PersonalResume /><YouTubeLinkForm /></div>
}
