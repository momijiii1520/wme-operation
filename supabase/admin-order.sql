-- WME Operation: "Admin Order" role + orders marked delivered automatically 7 days after posting.
-- Paste the whole file into Supabase > SQL Editor > Run. Safe to run more than once.

-- 1. New role 'order': can see and edit orders only (Order + Tracking pages). Cannot delete, cannot see stock.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('owner','staff','order'));

drop policy if exists "order read" on public.docs;
create policy "order read" on public.docs for select to authenticated
  using (public.my_role() = 'order' and col in ('orders','config'));
drop policy if exists "order insert" on public.docs;
create policy "order insert" on public.docs for insert to authenticated
  with check (public.my_role() = 'order' and col = 'orders');
drop policy if exists "order update" on public.docs;
create policy "order update" on public.docs for update to authenticated
  using (public.my_role() = 'order' and col = 'orders') with check (public.my_role() = 'order' and col = 'orders');

-- 2. Orders still "shipped" 7 days after they were posted become "delivered".
create or replace function public.auto_deliver() returns integer
language plpgsql security definer set search_path = public as $$
declare
  n integer;
  ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  update public.docs d
     set data = d.data || jsonb_build_object(
           'status', 'delivered',
           'updated', ms,
           'hist', (case when jsonb_typeof(d.data->'hist') = 'array' then d.data->'hist' else '[]'::jsonb end)
                   || jsonb_build_array(jsonb_build_object('s', 'delivered', 'ts', ms, 'auto', true)))
   where d.col = 'orders'
     and d.data->>'status' = 'shipped'
     and coalesce(
           (select max((h->>'ts')::bigint)
              from jsonb_array_elements(case when jsonb_typeof(d.data->'hist') = 'array' then d.data->'hist' else '[]'::jsonb end) h
             where h->>'s' = 'shipped' and h->>'ts' ~ '^\d+$'),
           case when d.data->>'updated' ~ '^\d+$' then (d.data->>'updated')::bigint end,
           case when d.data->>'ts' ~ '^\d+$' then (d.data->>'ts')::bigint end
         ) < ms - 7::bigint * 86400000;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.auto_deliver() from public, anon, authenticated;

-- 3. Run it every hour.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'wme-auto-deliver';
select cron.schedule('wme-auto-deliver', '15 * * * *', $$select public.auto_deliver()$$);

-- 4. Run once now. The number shown = orders just marked delivered.
select public.auto_deliver() as orders_ditanda_diterima;
