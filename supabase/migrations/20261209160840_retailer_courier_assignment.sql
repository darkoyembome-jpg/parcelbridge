alter table public.organizations
  add column listed_for_assignment boolean not null default false,
  add constraint only_couriers_listed check (not listed_for_assignment or kind = 'courier');

grant select (listed_for_assignment), update (listed_for_assignment)
  on public.organizations to authenticated;

-- The view deliberately exposes only names and IDs of listed, verified couriers.
-- Keeping directory access separate from organization membership preserves shipment scoping.
create view public.assignable_couriers with (security_barrier = true) as
select courier.id, courier.name
from public.organizations courier
where courier.kind = 'courier' and courier.verified and courier.listed_for_assignment
  and exists (
    select 1 from public.memberships m
    join public.organizations retailer on retailer.id = m.organization_id
    where m.user_id = (select auth.uid())
      and retailer.kind = 'retailer' and retailer.verified
  );

revoke all on public.assignable_couriers from public, anon, authenticated;
grant select on public.assignable_couriers to authenticated;

alter policy retailer_shipment_create on public.shipments with check (
  exists (
    select 1 from public.memberships m
    join public.organizations retailer on retailer.id = m.organization_id
    where m.user_id = (select auth.uid()) and retailer.id = shipments.retailer_id
      and retailer.verified and retailer.kind = 'retailer'
  )
  and (courier_id is null or courier_id in (select id from public.assignable_couriers))
);
