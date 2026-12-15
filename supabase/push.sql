-- WME Operation: notis telefon bila ada order borang baru.
-- Paste seluruh fail ni dalam Supabase > SQL Editor > Run. Selamat dijalankan berulang kali.
-- Tiada rahsia dalam fail ni. Kunci rahsia notis disimpan di Edge Function (Secrets), bukan di sini.

create extension if not exists pg_net;

-- 1. Telefon owner yang dah hidupkan notis (satu baris satu telefon). Owner sahaja boleh baca/tulis baris sendiri.
create table if not exists public.push_subs (
  endpoint text primary key,
  p256dh   text not null,
  auth     text not null,
  user_id  uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ua       text,
  ts       timestamptz not null default now()
);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon;
grant select, insert, update, delete on public.push_subs to authenticated;
drop policy if exists "owner push" on public.push_subs;
create policy "owner push" on public.push_subs for all to authenticated
  using (public.my_role() = 'owner' and user_id = auth.uid())
  with check (public.my_role() = 'owner' and user_id = auth.uid());

-- Server (Edge Function) mesti boleh baca/tulis jadual ni. Eksplisit, supaya tak bergantung pada default projek.
grant all on public.push_subs to service_role;
grant select on public.docs to service_role;

-- 2. Borang yang dah dihantar notis (supaya satu borang hanya satu notis). Tiada siapa boleh baca kecuali server.
create table if not exists public.push_sent (
  id text primary key,
  ts timestamptz not null default now()
);
alter table public.push_sent enable row level security;
revoke all on public.push_sent from anon, authenticated;
grant all on public.push_sent to service_role;

-- 3. Bila borang baru masuk, panggil Edge Function push-borang. Kalau panggilan gagal, borang tetap masuk.
create or replace function public.push_borang_new() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    perform net.http_post(
      url := 'https://xjobylyoufnabaxeopsv.supabase.co/functions/v1/push-borang',
      headers := '{"Content-Type":"application/json"}'::jsonb,
      body := jsonb_build_object('id', new.id)
    );
  exception when others then null;
  end;
  return new;
end $$;
revoke all on function public.push_borang_new() from public, anon, authenticated;

drop trigger if exists push_borang on public.docs;
create trigger push_borang after insert on public.docs
  for each row when (new.col = 'borang') execute function public.push_borang_new();

select 'Notis telefon sedia';
