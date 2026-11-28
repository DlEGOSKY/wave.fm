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
  return <aside className="catalog-notice" role="status"><span aria-hidden="true">ⓘ</span><div><strong>La búsqueda general todavía no está disponible.</strong><p>Las seis selecciones editoriales de Inicio y los enlaces de YouTube están disponibles.</p></div><Link className="quiet-button" href="/">Ver selecciones</Link></aside>
}
