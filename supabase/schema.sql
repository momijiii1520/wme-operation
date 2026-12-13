-- WME Operation app — database setup. Paste the whole file into Supabase > SQL Editor > Run (once).
-- Data model mirrors the old Hub: documents grouped in 4 collections (orders, stok, masuk, config),
-- each one a JSON object, so the app logic can stay the same.

-- 1. Who is who: one row per login. role = 'owner' (everything) or 'staff' (stock records only).
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  role text not null check (role in ('owner','staff')),
  created_at timestamptz not null default now()
);

-- 2. All app data.
create table if not exists public.docs (
  col text not null check (col in ('orders','stok','masuk','config')),
  id text not null check (length(id) between 1 and 120),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (col, id)
);

-- 3. History of every change and delete, so a mistake can be undone (restore from here).
create table if not exists public.docs_log (
  log_id bigint generated always as identity primary key,
  col text not null,
  id text not null,
  action text not null,
  old_data jsonb,
  new_data jsonb,
  at timestamptz not null default now(),
  by_user uuid default auth.uid()
);

create or replace function public.docs_touch() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into public.docs_log(col,id,action,old_data) values (old.col, old.id, 'delete', old.data);
    return old;
  end if;
  new.updated_at := now();
  new.updated_by := auth.uid();
  insert into public.docs_log(col,id,action,old_data,new_data)
    values (new.col, new.id, lower(tg_op), case when tg_op='UPDATE' then old.data end, new.data);
  return new;
end $$;

drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before insert or update or delete on public.docs
  for each row execute function public.docs_touch();

-- 4. Role helpers (security definer so they can read profiles under RLS).
create or replace function public.my_role() returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where user_id = auth.uid()
$$;
revoke all on function public.my_role() from public;
grant execute on function public.my_role() to authenticated;

-- 5. Lock everything down. Nobody without a login can read or write anything.
alter table public.profiles enable row level security;
alter table public.docs enable row level security;
alter table public.docs_log enable row level security;

revoke all on public.profiles, public.docs, public.docs_log from anon;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant select on public.docs_log to authenticated;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated
  using (user_id = auth.uid() or public.my_role() = 'owner');

-- Owner: everything.
drop policy if exists "owner all" on public.docs;
create policy "owner all" on public.docs for all to authenticated
  using (public.my_role() = 'owner') with check (public.my_role() = 'owner');

-- Staff: read stock (stok + masuk), write only stok.
drop policy if exists "staff read stock" on public.docs;
create policy "staff read stock" on public.docs for select to authenticated
  using (public.my_role() = 'staff' and col in ('stok','masuk'));
drop policy if exists "staff write stok" on public.docs;
create policy "staff write stok" on public.docs for insert to authenticated
  with check (public.my_role() = 'staff' and col = 'stok');
drop policy if exists "staff update stok" on public.docs;
create policy "staff update stok" on public.docs for update to authenticated
  using (public.my_role() = 'staff' and col = 'stok') with check (public.my_role() = 'staff' and col = 'stok');
drop policy if exists "staff delete stok" on public.docs;
create policy "staff delete stok" on public.docs for delete to authenticated
  using (public.my_role() = 'staff' and col = 'stok');

-- History: owner only.
drop policy if exists "owner reads log" on public.docs_log;
create policy "owner reads log" on public.docs_log for select to authenticated
  using (public.my_role() = 'owner');

-- 6. Live updates (Aimy keys in → owner screen updates by itself).
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
