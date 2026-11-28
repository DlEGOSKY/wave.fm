'use client'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { isSavedWave, SavedWave } from './wave-sessions'
let client: SupabaseClient | null | undefined
export function getLibraryClient() {
  if (client !== undefined) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return client = null
  try { return client = createClient(url, key, { auth: { flowType: 'pkce' } }) }
  catch { return client = null }
}
export async function synchronizeLibrary(supabase: SupabaseClient, documents: SavedWave[]): Promise<SavedWave[]> {
  const { data, error } = await supabase.rpc('merge_saved_waves', { documents: documents.filter(isSavedWave) })
  if (error) throw new Error('No se pudo sincronizar la biblioteca. Tus waves siguen guardadas en este dispositivo.')
  if (!Array.isArray(data) || !data.every(isSavedWave)) throw new Error('La biblioteca remota devolvió datos incompletos. Tus waves locales se conservan.')
  return data
}
