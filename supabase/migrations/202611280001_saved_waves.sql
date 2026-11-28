-- Optional cloud library. Apply in a Supabase development project first.
-- Only saved wave definitions leave the device; no YouTube metadata or listening history.
create table public.saved_waves (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  document jsonb not null,
  primary key (user_id, id),
  constraint valid_document check ((
    jsonb_typeof(document) = 'object'
    and document ?& array['id','waveId','name','options','updatedAt','deleted']
    and (document - array['id','waveId','name','options','updatedAt','deleted']) = '{}'::jsonb
    and octet_length(document::text) <= 2048
    and document->>'waveId' in ('night-drive','focus-deep','chill-wave','jazz-cafe','good-vibes','gym-mode')
    and jsonb_typeof(document->'name') = 'string'
    and length(trim(document->>'name')) between 1 and 80
    and jsonb_typeof(document->'deleted') = 'boolean'
    and jsonb_typeof(document->'updatedAt') = 'number'
    and (document->>'updatedAt')::numeric between 1 and 9007199254740991
    and (document->>'updatedAt')::numeric = trunc((document->>'updatedAt')::numeric)
    and jsonb_typeof(document->'options') = 'object'
    and (document->'options') ?& array['vocals','entry']
    and ((document->'options') - array['vocals','entry']) = '{}'::jsonb
    and document->'options'->>'vocals' in ('all','instrumental')
    and document->'options'->'entry' in ('0'::jsonb,'1'::jsonb,'2'::jsonb)
    and id = document->>'id'
    and id = (document->>'waveId') || ':' || (document->'options'->>'vocals') || ':' || (document->'options'->>'entry')
  ) is true)
);
alter table public.saved_waves enable row level security;
create policy "Read own waves" on public.saved_waves for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own waves" on public.saved_waves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own waves" on public.saved_waves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.saved_waves from anon, authenticated;
grant select, insert, update on public.saved_waves to authenticated;

create function public.merge_saved_waves(documents jsonb)
returns setof jsonb language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if jsonb_typeof(documents) is distinct from 'array' or jsonb_array_length(documents) > 200 then
    raise exception 'Invalid library';
  end if;
  if exists (select 1 from jsonb_array_elements(documents) value where (value->>'updatedAt')::numeric > extract(epoch from now()) * 1000 + 300000) then
    raise exception 'Device clock is ahead';
  end if;
  insert into public.saved_waves (user_id, id, document)
    select auth.uid(), value->>'id', value from jsonb_array_elements(documents) value
  on conflict (user_id, id) do update set document = excluded.document
    where (excluded.document->>'updatedAt')::numeric > (saved_waves.document->>'updatedAt')::numeric
       or ((excluded.document->>'updatedAt')::numeric = (saved_waves.document->>'updatedAt')::numeric and (excluded.document->>'deleted')::boolean);
  return query select document from public.saved_waves where user_id = auth.uid();
end;
$$;
revoke all on function public.merge_saved_waves(jsonb) from public, anon;
grant execute on function public.merge_saved_waves(jsonb) to authenticated;
