// === hooks/useFavoritos.ts ===
// Maneja favoritos en localStorage — sin backend, privado y local.

'use client'

import { useState, useEffect, useCallback } from 'react'
import { Track } from '@/types/wave'

const STORAGE_KEY = 'wavefm:favoritos'
const MAX_FAVORITOS = 200

function readStorage(): Track[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Track[]) : []
  } catch {
    return []
  }
}

function writeStorage(tracks: Track[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tracks))
  } catch {
    console.warn('No se pudo guardar favorito')
  }
}

export function useFavoritos() {
  const [favoritos, setFavoritos] = useState<Track[]>([])

  // Carga inicial desde localStorage
  useEffect(() => {
    setFavoritos(readStorage())
  }, [])

  const esFavorito = useCallback(
    (trackId: string) => favoritos.some((t) => t.id === trackId),
    [favoritos]
  )

  const toggleFavorito = useCallback((track: Track) => {
    setFavoritos((prev) => {
      const existe = prev.some((t) => t.id === track.id)
      const updated = existe
        ? prev.filter((t) => t.id !== track.id)
        : [track, ...prev].slice(0, MAX_FAVORITOS)
      writeStorage(updated)
      return updated
    })
  }, [])

  const eliminarFavorito = useCallback((trackId: string) => {
    setFavoritos((prev) => {
      const updated = prev.filter((t) => t.id !== trackId)
      writeStorage(updated)
      return updated
    })
  }, [])

  const limpiarFavoritos = useCallback(() => {
    writeStorage([])
    setFavoritos([])
  }, [])

  return { favoritos, esFavorito, toggleFavorito, eliminarFavorito, limpiarFavoritos }
}