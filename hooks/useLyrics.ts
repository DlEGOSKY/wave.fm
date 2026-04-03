// === hooks/useLyrics.ts ===
// ACTUALIZADO — parser más robusto para títulos de YouTube

'use client'

import { useState, useEffect } from 'react'
import { Track } from '@/types/wave'

interface LyricsState {
  lyrics: string | null
  loading: boolean
  error: string | null
}

function cleanText(text: string): string {
  return text
    .replace(/\(.*?\)/g, '')     // quita (Video Oficial), (Lyrics), (Official Audio)
    .replace(/\[.*?\]/g, '')     // quita [HD], [Official], [4K]
    .replace(/ft\..*/i, '')      // quita ft. y todo lo que sigue
    .replace(/feat\..*/i, '')    // quita feat.
    .replace(/official.*/i, '')  // quita "official video" al final
    .replace(/video.*/i, '')     // quita "video" al final  
    .replace(/lyrics.*/i, '')    // quita "lyrics" al final
    .replace(/\|.*/g, '')        // quita pipe y todo lo que sigue
    .replace(/\s+/g, ' ')
    .trim()
}

function parseTrackInfo(track: Track): { artist: string; title: string } | null {
  const rawTitle = track.title

  // Patrón más común: "Artista - Canción"
  const dashIdx = rawTitle.indexOf(' - ')
  if (dashIdx > 0) {
    const part1 = cleanText(rawTitle.slice(0, dashIdx))
    const part2 = cleanText(rawTitle.slice(dashIdx + 3))

    if (part1 && part2) {
      return { artist: part1, title: part2 }
    }
  }

  // Patrón con guion simple: "Artista – Canción" (guion largo)
  const longDashIdx = rawTitle.indexOf(' – ')
  if (longDashIdx > 0) {
    const part1 = cleanText(rawTitle.slice(0, longDashIdx))
    const part2 = cleanText(rawTitle.slice(longDashIdx + 3))
    if (part1 && part2) {
      return { artist: part1, title: part2 }
    }
  }

  // Fallback: usar canal como artista y título limpio como canción
  const cleanChannel = track.channel
    .replace(/VEVO$/i, '')
    .replace(/Official$/i, '')
    .replace(/Music$/i, '')
    .trim()

  const cleanTitle = cleanText(rawTitle)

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
    setState({ lyrics: null, loading: true, error: null })

    const fetchLyrics = async () => {
      try {
        const params = new URLSearchParams({
          artist: parsed.artist,
          title: parsed.title,
        })
        const res = await fetch(`/api/lyrics?${params}`)
        if (cancelled) return

        if (!res.ok) {
          setState({
            lyrics: null, loading: false,
            error: `Letras no encontradas para "${parsed.artist} - ${parsed.title}".`,
          })
          return
        }

        const data = await res.json()
        if (cancelled) return
        setState({ lyrics: data.lyrics, loading: false, error: null })
      } catch {
        if (!cancelled) {
          setState({ lyrics: null, loading: false, error: 'Error al cargar las letras.' })
        }
      }
    }

    fetchLyrics()
    return () => { cancelled = true }
  }, [track?.id])

  return state
}