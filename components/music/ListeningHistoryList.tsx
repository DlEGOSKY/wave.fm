'use client'
import Image from 'next/image'
import { useMemo } from 'react'
import type { HistorialEntry } from '@/hooks/useHistorial'
import type { Track } from '@/types/wave'
import { getWaveById } from '@/lib/waves'
import { historyDate, historySourceName } from '@/lib/library-search'
import { PlayIcon } from '@/components/ui/MusicIcons'
import AddToCollectionButton from '@/components/ui/AddToCollectionButton'

export default function ListeningHistoryList({ entries, currentId, onPlay }: { entries: HistorialEntry[]; currentId?: string; onPlay: (track: Track) => void }) {
  const rows = useMemo(() => entries.map(entry => ({ entry, wave: getWaveById(entry.waveId ?? ''), date: historyDate(entry.timestamp) })), [entries])
  return <ol className="library-history-list">{rows.map(({ entry, wave, date }, index) => {
    return <li key={entry.track.id + '-' + entry.timestamp + '-' + index} data-active={entry.track.id === currentId}>
      <button className="library-history-play" aria-label={'Reproducir ' + entry.track.title} onClick={() => onPlay(entry.track)}>
        {entry.track.thumbnail && <Image src={entry.track.thumbnail} alt="" width={48} height={48} />}
        <span className="library-history-copy"><strong>{entry.track.title}</strong><span>{entry.track.channel}</span><small>{historySourceName(entry.waveId)} · <time dateTime={date.dateTime}>{date.label}</time></small></span>
        <PlayIcon />
      </button><AddToCollectionButton track={entry.track} artworkId={wave?.id} />
    </li>
  })}</ol>
}
