-- Leader summary: also return the customer's address. Safe to run more than once.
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

select 'Alamat customer dah ada' as status;
