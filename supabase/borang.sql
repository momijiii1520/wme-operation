-- WME Operation: public order form ("Borang Order").
-- Customers, leaders and agents fill in name, address, phone and bottles. Each one lands in the app's
-- Order page under "Order dari borang", waiting for the owner to accept it into the SPX table.
-- Links: a leader link and a customer (HQ) link, both fixed until the owner closes or changes them.
-- Paste the whole file into Supabase > SQL Editor > Run. Safe to run more than once.
--
-- Security: the public (anon) can ONLY call borang_hantar(), borang_info() and leader_orders() (leader summary, by private key).
-- They cannot read, change or delete anything. Tables stay locked.

-- 1. Allow a new collection 'borang' (pending form orders) in the docs table.
alter table public.docs drop constraint if exists docs_col_check;
alter table public.docs add constraint docs_col_check check (col in ('orders','stok','masuk','config','borang'));

-- Admin Order role may see and clear pending form orders too (owner already can do everything).
drop policy if exists "order read borang" on public.docs;
create policy "order read borang" on public.docs for select to authenticated
  using (public.my_role() = 'order' and col = 'borang');
drop policy if exists "order delete borang" on public.docs;
create policy "order delete borang" on public.docs for delete to authenticated
  using (public.my_role() = 'order' and col = 'borang');

-- 2. Send one order from the form. Returns {"ok":true} or {"ok":false,"e":"<reason>"}.
-- Two secret links, made in the app (Order page > Link borang), kept in docs config/'borang':
--   lk = leader link key (stays until the owner changes it), ck = customer (HQ) link key (stays until the owner closes it),
--   p  = personal links {key: {"by": name, "via": "leader"|"agent"}}: a leader/agent shares it with their own customers.
create or replace function public.borang_jenis(p_key text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when length(coalesce(p_key,'')) < 16 then 'none'
    when c.data->>'lk' = p_key then 'leader'
    when jsonb_typeof(c.data->'p') = 'object' and c.data->'p' ? p_key
         and c.data->'p'->p_key->>'via' in ('leader','agent') and length(coalesce(c.data->'p'->p_key->>'by','')) >= 2 then 'orang'
    when c.data->>'ck' = p_key then 'customer'
    else 'none' end
  from (select (select data from public.docs where col = 'config' and id = 'borang') as data) c
$$;

drop function if exists public.borang_hantar(text, text, text, integer, text, text);
drop function if exists public.borang_info();
create or replace function public.borang_hantar(p_key text, p_name text, p_phone text, p_addr text, p_qty integer, p_via text, p_by text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  jn text := public.borang_jenis(p_key);
  nm text := left(regexp_replace(trim(coalesce(p_name, '')), '[[:cntrl:]]|\s+', ' ', 'g'), 80);
  ad text := left(regexp_replace(trim(coalesce(p_addr, '')), '[[:cntrl:]]|\s+', ' ', 'g'), 300);
  vi text := lower(coalesce(p_via, 'customer'));
  bk text := left(regexp_replace(trim(coalesce(p_by, '')), '[[:cntrl:]]|\s+', ' ', 'g'), 60);
  ph text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  ms bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  if jn = 'none' then return '{"ok":false,"e":"link"}'; end if;
  if jn = 'orang' then
    select o->>'via', left(o->>'by', 60) into vi, bk
      from (select data->'p'->p_key as o from public.docs where col = 'config' and id = 'borang') x;
  elsif jn = 'customer' then vi := 'customer'; elsif vi not in ('leader','agent') then vi := 'leader'; end if;
  if ph like '60%' then ph := '0' || substr(ph, 3); elsif ph ~ '^1\d{8,9}$' then ph := '0' || ph; end if;
  if length(nm) < 2 then return '{"ok":false,"e":"nama"}'; end if;
  if ph !~ '^01\d{8,9}$' then return '{"ok":false,"e":"telefon"}'; end if;
  if length(ad) < 15 or ad !~ '\d{5}' then return '{"ok":false,"e":"alamat"}'; end if;
  if p_qty is null or p_qty < 1 or p_qty > 20 then return '{"ok":false,"e":"botol"}'; end if;
  if vi <> 'customer' and length(bk) < 2 then return '{"ok":false,"e":"oleh"}'; end if;
  if vi = 'customer' then bk := ''; end if;

  -- anti-spam: same phone at most 3 forms in 10 minutes; at most 40 forms a minute overall; at most 500 waiting
  if (select count(*) from public.docs where col = 'borang' and data->>'phone' = ph
        and updated_at > now() - interval '10 minutes') >= 3 then return '{"ok":false,"e":"kerap"}'; end if;
  if (select count(*) from public.docs where col = 'borang' and updated_at > now() - interval '1 minute') >= 40
    then return '{"ok":false,"e":"sibuk"}'; end if;
  if (select count(*) from public.docs where col = 'borang') >= 500 then return '{"ok":false,"e":"penuh"}'; end if;

  insert into public.docs(col, id, data) values ('borang', 'b' || ms || '-' || substr(md5(random()::text), 1, 6),
    jsonb_build_object('ts', ms, 'name', nm, 'phone', ph, 'addr', ad, 'qty', p_qty, 'via', vi, 'by', bk));
  return '{"ok":true}';
end $$;

-- 3. What a link is: {"jenis":"leader"|"customer"|"orang"|"none"}. Leader names (same list as Tetapan) only for the leader link;
--    a personal link also says whose it is ("Tempahan melalui <name>") and that person's WhatsApp number for the help button.
create or replace function public.borang_info(p_key text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('jenis', j,
    'oleh', case when j = 'orang' then (select data->'p'->p_key->>'by' from public.docs where col = 'config' and id = 'borang') else '' end,
    'wa', case when j = 'orang' then regexp_replace(regexp_replace(coalesce((select data->'p'->p_key->>'wa' from public.docs where col = 'config' and id = 'borang'), ''), '\D', '', 'g'), '^0', '60') else '' end,
    'leaders', case when j = 'leader' then coalesce(
    (select data->'names' from public.docs where col = 'stok' and id = 'cfg-leaders' and jsonb_typeof(data->'names') = 'array'),
    '["Wahidah","Nadiah","Ain","Qusairi","Aliya","Shauqi","Atiq"]'::jsonb) else '[]'::jsonb end)
  from (select public.borang_jenis(p_key) as j) x
$$;

revoke all on function public.borang_jenis(text) from public, anon, authenticated;
revoke all on function public.borang_hantar(text, text, text, text, integer, text, text), public.borang_info(text) from public;
grant execute on function public.borang_hantar(text, text, text, text, integer, text, text), public.borang_info(text) to anon, authenticated;

-- 4. Leader summary page: a private key per leader (p[link].sk, separate from the order link, so customers never see it).
--    Returns only that leader's orders: customer name, phone, address and bottles, date, status, whether the leader has paid HQ, and east/west (for postage). The link is private: anyone holding it sees these customers' addresses.
-- East Malaysia (Labuan 87xxx, Sabah 88-91xxx, Sarawak 93-98xxx) pays the higher postage. Only this yes/no goes to the leader, never the postcode.
create or replace function public.pc_timur(p text) returns boolean
language sql immutable set search_path = public as $$
  select case when p ~ '^\d{5}$' then (p::int between 87000 and 91999) or (p::int between 93000 and 98999) else false end
$$;

create or replace function public.leader_orders(p_key text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare who text; res jsonb;
begin
  if length(coalesce(p_key, '')) < 16 then return '{"ok":false}'::jsonb; end if;
  select x.value->>'by' into who
    from public.docs c, jsonb_each(coalesce(c.data->'p', '{}'::jsonb)) x
    where c.col = 'config' and c.id = 'borang' and x.value->>'sk' = p_key and x.value->>'via' = 'leader'
    limit 1;
  if who is null then return '{"ok":false}'::jsonb; end if;
  select coalesce(jsonb_agg(to_jsonb(o) order by o.ts desc), '[]'::jsonb) into res from (
    select (data->>'ts')::bigint as ts, 'Order baru' as status, data->>'name' as name, data->>'phone' as phone, data->>'addr' as addr, (data->>'qty')::numeric::int as qty, false as paid, public.pc_timur(substring(data->>'addr' from '.*\y(\d{5})\y')) as east
      from public.docs where col = 'borang' and data->>'via' = 'leader' and data->>'by' = who
    union all
    select (data->>'ts')::bigint, 'Dalam jadual', data->'cust'->>'name', data->'cust'->>'phone',
           concat_ws(' ', data->'cust'->>'addr', case when position(coalesce(data->'cust'->>'pc', '') in coalesce(data->'cust'->>'addr', '')) = 0 then data->'cust'->>'pc' end),
           (data->>'qty')::numeric::int, (data->>'paid') is not null,
           public.pc_timur(coalesce(nullif(data->'cust'->>'pc', ''), substring(data->'cust'->>'addr' from '.*\y(\d{5})\y')))
      from public.docs where col = 'orders' and data->>'borang' = 'true' and data->>'via' = 'leader' and data->>'by' = who
  ) o;
  return jsonb_build_object('ok', true, 'by', who, 'orders', res);
end $$;

revoke all on function public.leader_orders(text) from public;
grant execute on function public.leader_orders(text) to anon, authenticated;

select 'Borang order sedia' as status;
