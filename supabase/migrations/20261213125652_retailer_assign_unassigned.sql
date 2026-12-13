create policy retailer_assign_unassigned on public.shipments
for update to authenticated
using (
  courier_id is null
  and not exists (select 1 from public.platform_admins)
  and exists (
    select 1 from public.memberships m
    join public.organizations o on o.id = m.organization_id
    where m.user_id = (select auth.uid()) and o.id = shipments.retailer_id
      and o.kind = 'retailer' and o.verified
  )
)
with check (
  courier_id in (select id from public.assignable_couriers)
  and not exists (select 1 from public.platform_admins)
  and exists (
    select 1 from public.memberships m
    join public.organizations o on o.id = m.organization_id
    where m.user_id = (select auth.uid()) and o.id = shipments.retailer_id
      and o.kind = 'retailer' and o.verified
  )
);
