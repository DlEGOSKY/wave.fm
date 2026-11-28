import { expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { synchronizeLibrary } from '@/lib/library-cloud'
it('preserves the local library on remote errors or invalid response data', async () => {
  const rpc = vi.fn().mockResolvedValueOnce({ error: { message: 'private backend details' } }).mockResolvedValueOnce({ data: [null, {}], error: null })
  const client = { rpc } as unknown as SupabaseClient
  await expect(synchronizeLibrary(client, [])).rejects.toThrow('siguen guardadas')
  await expect(synchronizeLibrary(client, [])).rejects.toThrow('datos incompletos')
  expect(rpc).toHaveBeenCalledWith('merge_saved_waves', { documents: [] })
})
