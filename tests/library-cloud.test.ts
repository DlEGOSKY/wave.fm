import { expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { readCloudLibrary, synchronizeLibrary } from '@/lib/library-cloud'
const wave = { id: 'night-drive:all:0', waveId: 'night-drive', name: 'Mi noche', options: { vocals: 'all' as const, entry: 0 as const }, updatedAt: 100, deleted: false }
function fake(response: unknown) {
  const query = { select: vi.fn(), eq: vi.fn(), limit: vi.fn(), abortSignal: vi.fn(), setHeader: vi.fn() }
  for (const name of ['select', 'eq', 'limit', 'abortSignal'] as const) query[name].mockReturnValue(query)
  query.setHeader.mockResolvedValue(response)
  const auth = { getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'alice' }, access_token: 'fixture-token' } }, error: null }) }
  const rpc = vi.fn().mockReturnValue(query), from = vi.fn().mockReturnValue(query)
  return { client: { auth, rpc, from } as unknown as SupabaseClient, auth, rpc, from, query }
}
it('pins reads and writes to the reviewed account and sends only the canonical wave fields', async () => {
  const { client, query, rpc, from } = fake({ data: [wave], error: null })
  const signal = new AbortController().signal
  await synchronizeLibrary(client, [{ ...wave, extra: 'private' } as typeof wave], 'alice', signal)
  expect(rpc).toHaveBeenCalledWith('merge_saved_waves', { documents: [wave] })
  expect(query.setHeader).toHaveBeenCalledWith('Authorization', 'Bearer fixture-token')
  query.setHeader.mockResolvedValue({ data: [{ document: wave }], error: null })
  expect(await readCloudLibrary(client, 'alice', signal)).toEqual([wave])
  expect(from).toHaveBeenCalledWith('saved_waves')
  expect(query.eq).toHaveBeenCalledWith('user_id', 'alice')
  expect(query.abortSignal).toHaveBeenCalledWith(signal)
})
it('never sends a request after the session switches accounts or the operation aborts', async () => {
  const { client, rpc, from } = fake({ data: [], error: null })
  const controller = new AbortController()
  await expect(synchronizeLibrary(client, [wave], 'bob', controller.signal)).rejects.toThrow('cuenta cambió')
  controller.abort()
  await expect(readCloudLibrary(client, 'alice', controller.signal)).rejects.toThrow('canceló')
  expect(rpc).not.toHaveBeenCalled(); expect(from).not.toHaveBeenCalled()
})
it('preserves local data and hides backend details on errors or invalid data', async () => {
  const { client, query } = fake({ error: { message: 'private backend detail' } })
  const signal = new AbortController().signal
  await expect(synchronizeLibrary(client, [], 'alice', signal)).rejects.toThrow('locales se conservan')
  query.setHeader.mockResolvedValue({ data: [null, {}], error: null })
  await expect(synchronizeLibrary(client, [], 'alice', signal)).rejects.toThrow('datos incompletos')
  query.setHeader.mockResolvedValue({ error: { message: 'secret' } })
  await expect(readCloudLibrary(client, 'alice', signal)).rejects.toThrow('locales se conservan')
})
