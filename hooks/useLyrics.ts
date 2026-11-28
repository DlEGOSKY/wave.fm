// === hooks/useLyrics.ts ===
// ACTUALIZADO — parser corregido, no corta el artista con ft.

'use client'

import { useState, useEffect } from 'react'
import { Track } from '@/types/wave'
import { apiGet } from '@/lib/api'

interface LyricsState {
  lyrics: string | null
  loading: boolean
  error: string | null
}

function cleanSongTitle(title: string): string {
  return title
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/ft\..*/i, '')
    .replace(/feat\..*/i, '')
    .replace(/official.*/i, '')
    .replace(/video.*/i, '')
    .replace(/lyrics.*/i, '')
    .replace(/audio.*/i, '')
    .replace(/\|.*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseTrackInfo(track: Track): { artist: string; title: string } | null {
  const rawTitle = track.title

  // Buscar separador " - " o " – "
  const sep = rawTitle.includes(' – ') ? ' – ' : rawTitle.includes(' - ') ? ' - ' : null

  if (sep) {
    const dashIdx = rawTitle.indexOf(sep)
    const left  = rawTitle.slice(0, dashIdx).trim()
    const right = rawTitle.slice(dashIdx + sep.length).trim()

    // Limpiar solo el título (parte derecha), NO el artista
    const cleanedTitle = cleanSongTitle(right)

    // Limpiar el artista solo de paréntesis y corchetes, NO de ft.
    const cleanedArtist = left
      .replace(/\(.*?\)/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    if (cleanedArtist && cleanedTitle) {
      // Si el artista tiene "ft." usar solo la parte antes
      const mainArtist = cleanedArtist.split(/\s+ft\./i)[0].trim()
      return { artist: mainArtist, title: cleanedTitle }
    }
  }

  // Fallback: canal como artista
  const cleanChannel = track.channel
    .replace(/VEVO$/i, '')
    .replace(/Official$/i, '')
    .replace(/Music$/i, '')
    .trim()

  const cleanTitle = cleanSongTitle(rawTitle)

  if (cleanChannel && cleanTitle) {
    return { artist: cleanChannel, title: cleanTitle }
  }

  return null
}

export function useLyrics(track: Track | null): LyricsState {
  const [state, setState] = useState<LyricsState>({
    lyrics: null, loading: false, error: null,
  })

  useEffect(() => {
    if (!track) {
      setState({ lyrics: null, loading: false, error: null })
      return
    }

    const parsed = parseTrackInfo(track)
    if (!parsed) {
      setState({ lyrics: null, loading: false, error: 'No se pudo identificar artista y canción.' })
      return
    }

    let cancelled = false
    const controller = new AbortController()
    setState({ lyrics: null, loading: true, error: null })

    const fetchLyrics = async () => {
      try {
        const params = new URLSearchParams({ artist: parsed.artist, title: parsed.title })
        const data = await apiGet<{ lyrics: string }>(`/api/lyrics?${params}`, controller.signal)
        if (cancelled) return
        setState({ lyrics: data.lyrics, loading: false, error: null })
      } catch (error) {
        if (!cancelled) setState({ lyrics: null, loading: false, error: error instanceof Error ? error.message : 'Error al cargar las letras.' })
      }
    }

    fetchLyrics()
    return () => { cancelled = true; controller.abort() }
  }, [track])

  return state
}