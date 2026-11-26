'use client'
import { useCallback } from 'react'
import { Track } from '@/types/wave'
import { isTrack, useLocalList } from '@/lib/local-store'
export function useFavoritos() {
  const [favoritos, update] = useLocalList('wavefm:favoritos', isTrack)
  const esFavorito = useCallback((id: string) => favoritos.some(t => t.id === id), [favoritos])
  const toggleFavorito = useCallback((track: Track) => update(list => list.some(t => t.id === track.id)
    ? list.filter(t => t.id !== track.id) : [track, ...list].slice(0, 200)), [update])
  const eliminarFavorito = useCallback((id: string) => update(list => list.filter(t => t.id !== id)), [update])
  const limpiarFavoritos = useCallback(() => update(() => []), [update])
  return { favoritos, esFavorito, toggleFavorito, eliminarFavorito, limpiarFavoritos }
}
