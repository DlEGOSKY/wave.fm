import { isCollection, MAX_COLLECTIONS, TrackCollection } from './collections'

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024
const FORMAT = 'wave.fm.collections'
const clean = (collection: TrackCollection): TrackCollection => ({
  id: collection.id, name: collection.name.trim(), artworkId: collection.artworkId,
  archived: collection.archived, updatedAt: collection.updatedAt,
  tracks: collection.tracks.map(({ id, title, channel, thumbnail, duration }) => ({ id, title, channel, thumbnail, duration })),
})
export function parseCollectionBackup(text: string): TrackCollection[] {
  if (text.length > MAX_BACKUP_BYTES || new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) throw new Error('La copia supera el límite de 2 MB.')
  let data: unknown
  try { data = JSON.parse(text) } catch { throw new Error('El archivo no contiene JSON válido.') }
  if (!data || typeof data !== 'object') throw new Error('El archivo no es una copia de colecciones de Wave.fm.')
  const packet = data as { format?: unknown; version?: unknown; collections?: unknown }
  if (packet.format !== FORMAT || packet.version !== 1) throw new Error('Esta versión de copia no es compatible con Wave.fm.')
  const records = packet.collections
  if (!Array.isArray(records) || !records.length || records.length > MAX_COLLECTIONS) throw new Error('La copia debe contener entre 1 y 20 colecciones.')
  if (!records.every((record: unknown) => isCollection(record) && record.tracks.every(track => track.title.length <= 300 && track.channel.length <= 200 && track.thumbnail.length <= 500))) throw new Error('La copia contiene una colección o un video inválido. No se ha importado nada.')
  const collections = records as TrackCollection[]
  if (new Set(collections.map(item => item.id)).size !== records.length || new Set(collections.map(item => item.name.trim().toLocaleLowerCase('es'))).size !== records.length) throw new Error('La copia contiene colecciones duplicadas.')
  return collections.map(clean)
}
export function exportCollectionBackup(collections: TrackCollection[]): string {
  const text = JSON.stringify({ format: FORMAT, version: 1, exportedAt: new Date().toISOString(), collections: collections.map(clean) }, null, 2)
  parseCollectionBackup(text)
  return text
}
export function copyImportedCollections(current: TrackCollection[], incoming: TrackCollection[]): TrackCollection[] {
  // Validate again at confirmation, before making a single atomic storage write.
  const validated = parseCollectionBackup(exportCollectionBackup(incoming))
  if (current.length + validated.length > MAX_COLLECTIONS) throw new Error('La importación superaría el límite de 20 colecciones, incluidas las archivadas. No se ha importado nada.')
  const names = new Set(current.map(item => item.name.trim().toLocaleLowerCase('es')))
  const copies = validated.map(record => {
    let name = record.name
    let number = 1
    while (names.has(name.toLocaleLowerCase('es'))) {
      const suffix = number === 1 ? ' (copia)' : ' (copia ' + number + ')'
      name = record.name.slice(0, 60 - suffix.length).trimEnd() + suffix
      number++
    }
    names.add(name.toLocaleLowerCase('es'))
    return { ...record, id: crypto.randomUUID(), name, updatedAt: Date.now() }
  })
  return [...copies, ...current]
}
