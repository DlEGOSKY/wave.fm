'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { apiGet } from '@/lib/api'
export default function CatalogNotice() {
  const [configured, setConfigured] = useState<boolean | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    apiGet<{ catalogConfigured: boolean }>('/api/status', controller.signal)
      .then(data => { if (!controller.signal.aborted) setConfigured(data.catalogConfigured) })
      .catch(() => { /* Direct link entry stays available when the status request fails. */ })
    return () => controller.abort()
  }, [])
  if (configured !== false) return null
  return <aside className="catalog-notice" role="status"><span aria-hidden="true">ⓘ</span><div><strong>La búsqueda y las waves necesitan configuración.</strong><p>Puedes abrir un enlace de YouTube mientras se configura el catálogo.</p></div><Link className="quiet-button" href="/reproductor#youtube-link">Abrir un enlace</Link></aside>
}
