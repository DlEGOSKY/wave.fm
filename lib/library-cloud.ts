'use client'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { SavedWave } from './wave-sessions'
import { cloudDocuments, validateCloudDocuments } from './library-sync'
let client: SupabaseClient | null | undefined
export function getLibraryClient() {
  if (client !== undefined) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return client = null
  try { return client = createClient(url, key, { auth: { flowType: 'pkce' } }) }
  catch { return client = null }
}
async function accountToken(supabase: SupabaseClient, expectedUserId: string, signal: AbortSignal) {
  const { data, error } = await supabase.auth.getSession()
  if (signal.aborted) throw new Error('Se canceló la operación.')
  if (error || !data.session || data.session.user.id !== expectedUserId) throw new Error('La cuenta cambió. Vuelve a revisar la sincronización.')
  return data.session.access_token
}
export async function readCloudLibrary(supabase: SupabaseClient, userId: string, signal: AbortSignal): Promise<SavedWave[]> {
  const token = await accountToken(supabase, userId, signal)
  const { data, error } = await supabase.from('saved_waves').select('document').eq('user_id', userId).limit(201).abortSignal(signal).setHeader('Authorization', 'Bearer ' + token)
  if (error) throw new Error('No se pudo revisar tu cuenta. Tus waves locales se conservan. Puedes reintentarlo.')
  if (!Array.isArray(data)) return validateCloudDocuments(null)
  return validateCloudDocuments(data.map(row => row?.document))
}
export async function synchronizeLibrary(supabase: SupabaseClient, documents: SavedWave[], userId: string, signal: AbortSignal): Promise<SavedWave[]> {
  const token = await accountToken(supabase, userId, signal)
  const { data, error } = await supabase.rpc('merge_saved_waves', { documents: cloudDocuments(documents) }).abortSignal(signal).setHeader('Authorization', 'Bearer ' + token)
  if (error) throw new Error('No se pudo confirmar la sincronización. Tus waves locales se conservan. Revisa de nuevo: la cuenta podría haber recibido los cambios.')
  return validateCloudDocuments(data)
}
