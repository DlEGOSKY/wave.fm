// === hooks/useLyrics.ts ===
// Obtiene letras del track actual desde /api/lyrics.
// Parsea el título del video para extraer artista y canción.
// Muchos títulos de YouTube tienen el formato "Canción - Artista" o "Artista - Canción".

'use client'

import { useState, useEffect } from 'react'
import { Track } from '@/types/wave'

interface LyricsState {
  lyrics: string | null
  loading: boolean
  error: string | null
}

// Intenta extraer artista y canción del título de YouTube.
// Formatos comunes:
//   "Gasolina - Daddy Yankee"
//   "Daddy Yankee - Gasolina (Video Oficial)"
//   "Daddy Yankee Ft. Someone - Canción"
function parseTrackInfo(track: Track): { artist: string; title: string } {
  const channel = track.channel
    .replace(/VEVO$/i, '')
    .replace(/Official$/i, '')
    .replace(/Music$/i, '')
    .trim()

  // Limpiar el título de YouTube — quitar paréntesis y corchetes
  const cleanTitle = track.title
    .replace(/\(.*?\)/g, '')    // quita (Video Oficial), (Lyrics), etc.
    .replace(/\[.*?\]/g, '')    // quita [Official], [HD], etc.
    .replace(/ft\..*/i, '')     // quita ft. colaboraciones
    .replace(/feat\..*/i, '')
    .trim()

  // Si tiene " - " lo usamos para separar
  const parts = cleanTitle.split(' - ')
  if (parts.length >= 2) {
    // Heurística: si el canal coincide con la primera parte, artista=parte1, canción=parte2
    const first = parts[0].trim()
    const rest  = parts.slice(1).join(' - ').trim()
    return { artist: first, title: rest }
  }

  // Sin guion: usamos el canal como artista y el título completo como canción
  return { artist: channel, title: cleanTitle }
}

export function useLyrics(track: Track | null): LyricsState {
  const [state, setState] = useState<LyricsState>({
    lyrics: null,
    loading: false,
    error: null,
  })

  useEffect(() => {
    if (!track) {
      setState({ lyrics: null, loading: false, error: null })
      return
    }

    let cancelled = false
    setState({ lyrics: null, loading: true, error: null })

    const { artist, title } = parseTrackInfo(track)

    const fetchLyrics = async () => {
      try {
        const params = new URLSearchParams({ artist, title })
        const res = await fetch(`/api/lyrics?${params}`)
        if (cancelled) return

        if (!res.ok) {
          setState({ lyrics: null, loading: false, error: 'Letras no disponibles para este track.' })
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