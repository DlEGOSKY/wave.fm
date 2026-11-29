'use client'
import { useId, useRef, useState } from 'react'
import { CollectionResult, TrackCollection } from '@/lib/collections'
import { exportCollectionBackup, MAX_BACKUP_BYTES, parseCollectionBackup } from '@/lib/collection-backup'

export default function CollectionBackup({ collections, onImport, report }: {
  collections: TrackCollection[]
  onImport: (incoming: TrackCollection[]) => CollectionResult
  report: (result: CollectionResult, success: string) => boolean
}) {
  const [preview, setPreview] = useState<TrackCollection[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  function download() {
    setError('')
    try {
      const blob = new Blob([exportCollectionBackup(collections)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url; link.download = 'wave-fm-colecciones.json'; link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) { setError(error instanceof Error ? error.message : 'No se pudo crear la copia.') }
  }
  function closePreview() { setPreview(null); trigger.current?.focus() }
  return <div className="collection-backup">
    <details><summary>Copia de seguridad y traslado</summary><p>Exporta tus colecciones activas y archivadas a un archivo. Puedes importarlo en otro navegador. Incluye nombres, portadas, orden y datos de los videos; el audio se reproduce desde YouTube.</p>
      <div className="studio-actions"><button className="quiet-button" disabled={!collections.length || busy} onClick={download}>Exportar colecciones</button><button ref={trigger} className="quiet-button" disabled={busy} onClick={() => { setError(''); file.current?.click() }}>Importar copia</button></div>
      <input ref={file} id={id} type="file" aria-label="Archivo de copia de colecciones" accept=".json,application/json" hidden onChange={async event => {
        const selected = event.target.files?.[0]
        event.target.value = ''
        setError(''); setPreview(null)
        if (!selected) return
        if (selected.size > MAX_BACKUP_BYTES) { setError('La copia supera el límite de 2 MB.'); return }
        setBusy(true)
        try { setPreview(parseCollectionBackup(await selected.text())) }
        catch (error) { setError(error instanceof Error ? error.message : 'No se pudo leer el archivo.') }
        finally { setBusy(false) }
      }} />
      {busy && <p role="status">Leyendo la copia…</p>}
      {error && <p role="alert">{error}</p>}
      {preview && <section className="backup-preview" aria-labelledby={id + '-preview'}><h3 id={id + '-preview'}>Revisa tu copia</h3><p>{preview.length} colecciones · {preview.reduce((sum, item) => sum + item.tracks.length, 0)} videos · {preview.filter(item => item.archived).length} archivadas</p><ul>{preview.map(item => <li key={item.id}>{item.name} · {item.tracks.length} videos{item.archived ? ' · archivada' : ''}</li>)}</ul><p>Se añadirán como copias. Tus colecciones actuales se conservan. El archivo se procesa en este navegador.</p><div className="studio-actions"><button className="action-button" onClick={() => {
        const result = onImport(preview)
        if (report(result, 'Copia importada. Tus colecciones anteriores se conservan.')) closePreview()
      }}>Importar {preview.length} {preview.length === 1 ? 'colección' : 'colecciones'}</button><button className="quiet-button" onClick={closePreview}>Cancelar importación</button></div></section>}
    </details>
  </div>
}
