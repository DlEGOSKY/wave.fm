'use client'
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Track } from '@/types/wave'
import CollectionPicker from '@/components/waves/CollectionPicker'

interface PickerRequest { track: Track; artworkId?: string }
const CollectionPickerContext = createContext<((track: Track, artworkId?: string) => void) | null>(null)
export function CollectionPickerProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<PickerRequest | null>(null)
  const pathname = usePathname()
  const open = useCallback((track: Track, artworkId?: string) => setRequest({ track, artworkId }), [])
  const close = useCallback(() => setRequest(null), [])
  useEffect(() => { setRequest(null) }, [pathname])
  return <CollectionPickerContext.Provider value={open}>
    <div className="collection-picker-background" inert={!!request}>{children}</div>
    {request && <CollectionPicker track={request.track} artworkId={request.artworkId} onClose={close} />}
  </CollectionPickerContext.Provider>
}
export function useCollectionPicker() {
  const open = useContext(CollectionPickerContext)
  if (!open) throw new Error('El selector de colecciones necesita CollectionPickerProvider.')
  return open
}
