-- Customer "Semak Tracking" portal: live lookup by phone number, no more copy-paste of a portal code.
-- Paste into Supabase > SQL Editor > Run (once). Safe to run again.
-- The public (anon) can ONLY call these two functions. The tables stay locked.
-- What a caller gets back for a phone number: order no, masked name (e.g. "Nur** Z."), date, status,
-- courier, tracking no, item count, status history. Never the address, full name or phone.

create or replace function public.safe_num(t text) returns numeric language sql immutable as $$
  select case when t ~ '^\s*-?\d+(\.\d+)?\s*$' then t::numeric else null end
$$;

create or replace function public.mask_name(n text) returns text language plpgsql immutable as $$
declare w text[]; a text; out text := '';
begin
  w := array_remove(regexp_split_to_array(trim(coalesce(n,'')), '\s+'), '');
  if coalesce(array_length(w,1),0) = 0 then return ''; end if;
  a := w[1];
  out := left(a, least(3, length(a))) || repeat('*', greatest(2, length(a) - 3));
  if array_length(w,1) >= 2 then out := out || ' ' || left(w[2], 1) || '.'; end if;
  return out;
end $$;

create or replace function public.semak_tracking(p_phone text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d text; k text; res jsonb; cut bigint;
begin
  d := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  if d like '60%' then d := '0' || substr(d, 3); elsif left(d, 1) <> '0' then d := '0' || d; end if;
  if length(d) < 10 or length(d) > 12 then return '[]'::jsonb; end if;
  k := right(d, 9);
  cut := (extract(epoch from now()) * 1000)::bigint - 180::bigint * 86400000;
  select coalesce(jsonb_agg(x order by (x->>'d')::bigint desc), '[]'::jsonb) into res from (
    select jsonb_build_object(
      'o', o.data->>'no',
      'n', public.mask_name(o.data->'cust'->>'name'),
      'd', public.safe_num(o.data->>'ts')::bigint,
      's', case when o.data->>'status' in ('pending','paid') then 'packing' else coalesce(o.data->>'status','packing') end,
      'c', coalesce(o.data->>'courier', ''),
      't', upper(regexp_replace(coalesce(o.data->>'tracking', ''), '\s', '', 'g')),
      'i', coalesce(public.safe_num(o.data->>'qty'),
             (select coalesce(sum(public.safe_num(it->>'qty')), 0)
                from jsonb_array_elements(case when jsonb_typeof(o.data->'items') = 'array' then o.data->'items' else '[]'::jsonb end) it)),
      'h', coalesce((select jsonb_agg(jsonb_build_array(h->>'s', public.safe_num(h->>'ts')::bigint))
                from jsonb_array_elements(case when jsonb_typeof(o.data->'hist') = 'array' then o.data->'hist' else '[]'::jsonb end) h), '[]'::jsonb)
    ) as x
    from public.docs o
    where o.col = 'orders'
      and coalesce(o.data->>'status', '') <> 'cancelled'
      and right(regexp_replace(coalesce(o.data->'cust'->>'phone', ''), '\D', '', 'g'), 9) = k
      and coalesce(public.safe_num(o.data->>'ts'), 0) > cut
    order by public.safe_num(o.data->>'ts') desc
    limit 10
  ) q;
  return res;
end $$;

-- Shop name, WhatsApp and logo for the portal header.
create or replace function public.semak_info() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'name', coalesce(c.data->>'bizName', 'Warisan Maktok Empire'),
    'wa', regexp_replace(regexp_replace(coalesce(c.data->>'bizPhone', ''), '\D', '', 'g'), '^0', '60'),
    'logo', case when coalesce(c.data->>'logoData', '') ~ '^data:image/(png|jpeg|webp);base64,' then c.data->>'logoData' else '' end)
  from (select (select data from public.docs where col = 'config' and id = 'main') as data) c
$$;

revoke all on function public.semak_tracking(text), public.semak_info(), public.mask_name(text), public.safe_num(text) from public;
grant execute on function public.semak_tracking(text), public.semak_info() to anon, authenticated;
