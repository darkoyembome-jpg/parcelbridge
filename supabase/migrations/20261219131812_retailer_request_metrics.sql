alter table public.shipments add column courier_assigned_at timestamptz;
create function parcelbridge_private.stamp_courier_assignment()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if new.courier_id is null then new.courier_assigned_at:=null;
  elsif tg_op='INSERT' then new.courier_assigned_at:=now();
  elsif old.courier_id is distinct from new.courier_id then new.courier_assigned_at:=now();
  else new.courier_assigned_at:=old.courier_assigned_at;
  end if;
  return new;
end $$;
revoke all on function parcelbridge_private.stamp_courier_assignment() from public,anon,authenticated;
create trigger stamp_courier_assignment before insert or update of courier_id on public.shipments
for each row execute function parcelbridge_private.stamp_courier_assignment();

create view public.retailer_request_metrics with (security_invoker=true,security_barrier=true) as
with activity as (
  select s.retailer_id, s.id as shipment_id, s.courier_id, d.status,
    to_char(d.created_at at time zone 'UTC','YYYY-MM') as month_key,
    case when d.status in ('accepted','rejected') and s.courier_id is not null
      and s.courier_assigned_at is not null
      and d.decided_at>=greatest(d.created_at,s.courier_assigned_at)
      then extract(epoch from d.decided_at-greatest(d.created_at,s.courier_assigned_at))
    end as response_seconds
  from public.memberships m
  join public.organizations o on o.id=m.organization_id and o.kind='retailer' and o.verified
  join public.shipments s on s.retailer_id=o.id
  join public.delivery_requests d on d.shipment_id=s.id
  where m.user_id=(select auth.uid())
    and not exists(select 1 from public.platform_admins a where a.user_id=m.user_id)
)
select retailer_id,coalesce(month_key,'all') as period_key,
  count(*) as total,count(distinct shipment_id) as parcels,
  count(*) filter(where status='pending') as pending,
  count(*) filter(where status='pending' and courier_id is null) as unassigned,
  count(*) filter(where status='withdrawn') as withdrawn,
  count(*) filter(where status='accepted') as accepted,
  count(*) filter(where status='rejected') as rejected,
  count(response_seconds) as timed,
  round(percentile_cont(0.5) within group (order by response_seconds::double precision))::bigint as median_seconds
from activity group by grouping sets ((retailer_id,month_key),(retailer_id));
revoke all on public.retailer_request_metrics from public,anon,authenticated;
grant select on public.retailer_request_metrics to authenticated;
