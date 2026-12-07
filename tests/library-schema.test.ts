// @vitest-environment node
import { readFile } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
const db = new PGlite()
const alice = '00000000-0000-4000-8000-000000000001'
const bob = '00000000-0000-4000-8000-000000000002'
const document = { id: 'night-drive:all:0', waveId: 'night-drive', name: 'Mi noche', options: { vocals: 'all', entry: 0 }, updatedAt: 100, deleted: false }
beforeAll(async () => {
  // Local PostgreSQL with Supabase's auth boundary modeled via the request claim.
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${alice}'), ('${bob}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    grant usage on schema auth to authenticated;
    grant execute on function auth.uid() to authenticated;`)
  await db.exec(await readFile(new URL('../supabase/migrations/202611280001_saved_waves.sql', import.meta.url), 'utf8'))
}, 30000)
beforeEach(async () => { await db.exec('reset role; truncate public.saved_waves;'); await db.query("select set_config('request.jwt.claim.sub', '', false)") })
afterAll(async () => db.close())
async function asUser(id: string) { await db.exec('set role authenticated'); await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]) }
async function merge(documents: unknown[]) { return (await db.query<{ document: typeof document }>('select public.merge_saved_waves($1::jsonb) as document', [JSON.stringify(documents)])).rows.map(row => row.document) }
it('executes the migration and prevents reading or writing another account', async () => {
  await asUser(alice)
  expect(await merge([document])).toEqual([document])
  await asUser(bob)
  expect(await merge([])).toEqual([])
  await expect(db.query('insert into public.saved_waves (user_id,id,document) values ($1,$2,$3::jsonb)', [alice, document.id, JSON.stringify(document)])).rejects.toMatchObject({ code: '42501' })
  expect((await db.query('update public.saved_waves set document=$1::jsonb where user_id=$2 returning id', [JSON.stringify({ ...document, name: 'Changed' }), alice])).rows).toEqual([])
  await asUser(alice)
  expect(await merge([])).toEqual([document])
})
it('merges atomically and preserves deletion against an older device', async () => {
  await asUser(alice)
  await merge([document])
  const removed = { ...document, deleted: true, updatedAt: 200 }
  await merge([removed])
  expect(await merge([document])).toEqual([removed])
  const revived = { ...document, updatedAt: 300 }
  expect(await merge([revived])).toEqual([revived])
})
it('keeps the existing cloud name when two active documents have the same timestamp', async () => {
  await asUser(alice)
  await merge([document])
  expect(await merge([{ ...document, name: 'Otro nombre con la misma fecha' }])).toEqual([document])
})
it('rejects anonymous access and unauthenticated RPC calls', async () => {
  await db.exec('set role anon')
  await expect(db.query('select * from public.saved_waves')).rejects.toMatchObject({ code: '42501' })
  await expect(merge([document])).rejects.toMatchObject({ code: '42501' })
  await db.exec('set role authenticated')
  await expect(merge([document])).rejects.toThrow('Authentication required')
})
it.each([
  { ...document, waveId: null },
  { ...document, options: { vocals: 'all', entry: 9 } },
  { ...document, id: 'wrong:id' },
  { ...document, name: '' },
  { ...document, extra: 'data that is not part of a wave' },
])('rejects invalid documents without weakening the table constraints (%#)', async invalid => {
  await asUser(alice)
  await expect(merge([invalid])).rejects.toMatchObject({ code: '23514' })
  expect(await merge([])).toEqual([])
})
