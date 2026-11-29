'use client'
import Image from 'next/image'
import { Track } from '@/types/wave'
import { useFavoritos } from '@/hooks/useFavoritos'
import { HeartIcon, PlayIcon } from '@/components/ui/MusicIcons'
import AddToCollectionButton from '@/components/ui/AddToCollectionButton'

export default function TrackList({ tracks, onPlay, currentId, onFavoriteToggle }: { tracks: Track[]; onPlay: (id: string) => void; currentId?: string; onFavoriteToggle?: (track: Track, button: HTMLButtonElement) => void }) {
  const { favoritos, toggleFavorito } = useFavoritos()
  return <ol className="music-track-list">{tracks.map((track, index) => {
    const favorite = favoritos.some(item => item.id === track.id)
    return <li key={track.id} data-active={currentId === track.id}>
      <button className="music-track-play" aria-label={'Reproducir ' + track.title} onClick={() => onPlay(track.id)}>
        <span className="music-track-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        {track.thumbnail && <Image src={track.thumbnail} alt="" width={48} height={48} />}
        <span className="music-track-copy"><strong>{track.title}</strong><small>{track.channel}</small></span>
        <PlayIcon />
      </button>
      <button className="music-track-favorite" aria-label={(favorite ? 'Quitar de' : 'Añadir a') + ' favoritos ' + track.title} aria-pressed={favorite} onClick={event => onFavoriteToggle ? onFavoriteToggle(track, event.currentTarget) : toggleFavorito(track)}><HeartIcon filled={favorite} /></button>
      <AddToCollectionButton track={track} />
    </li>
  })}</ol>
}
