-- Keep directory visibility separate from organization access used by shipment policies.
create function parcelbridge_private.list_assignable_couriers()
returns table(id uuid,name text)
language sql stable security definer set search_path = ''
as $$
  select c.id,c.name from public.organizations c
  where c.verified and c.kind='courier' and c.listed_for_assignment
    and not exists(select 1 from public.platform_admins where user_id=(select auth.uid()))
    and exists(select 1 from public.memberships m
      join public.organizations r on r.id=m.organization_id
      where m.user_id=(select auth.uid()) and r.kind='retailer' and r.verified)
$$;
revoke all on function parcelbridge_private.list_assignable_couriers() from public,anon;
grant execute on function parcelbridge_private.list_assignable_couriers() to authenticated;
create or replace view public.assignable_couriers
with (security_invoker=true,security_barrier=true) as
select id,name from parcelbridge_private.list_assignable_couriers();
revoke all on public.assignable_couriers from public,anon;
grant select on public.assignable_couriers to authenticated;

-- Preserve both restrictive policies, including actor and final status checks.
alter policy org_read on public.organizations using (
  id in (select organization_id from public.memberships) or
  (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2')
);
drop policy admin_org_read on public.organizations;
alter policy admin_org_verify on public.organizations
using (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2')
with check (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2');
alter policy admin_org_create on public.organizations
with check (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2' and not verified);
alter policy admin_membership_create on public.memberships
with check (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2');

alter policy exclusive_shipment_scope on public.shipments using (
  (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2') or
  (not exists(select 1 from public.platform_admins) and (
    (not exists(select 1 from public.memberships) and recipient_id=(select auth.uid())) or
    retailer_id in (select id from public.organizations where verified and kind='retailer') or
    courier_id in (select id from public.organizations where verified and kind='courier')
  ))
);
alter policy shipment_read on public.shipments using (
  (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2') or
  recipient_id=(select auth.uid()) or
  retailer_id in (select id from public.organizations where verified and kind='retailer') or
  courier_id in (select id from public.organizations where verified and kind='courier')
);
drop policy admin_shipment_read on public.shipments;

create policy create_shipment on public.shipments for insert to authenticated with check (
  retailer_id in (select id from public.organizations where verified and kind='retailer')
  and (
    (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2'
     and (courier_id is null or courier_id in (select id from public.organizations where verified and kind='courier')))
    or (not exists(select 1 from public.platform_admins)
     and retailer_id in (select organization_id from public.memberships)
     and (courier_id is null or courier_id in (select id from public.assignable_couriers)))
  )
);
drop policy admin_shipment_create on public.shipments;
drop policy retailer_shipment_create on public.shipments;
create policy assign_courier on public.shipments for update to authenticated
using (courier_id is null and (
  (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2')
  or (not exists(select 1 from public.platform_admins) and
      retailer_id in (select id from public.organizations where verified and kind='retailer'))
))
with check (
  (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2'
   and courier_id in (select id from public.organizations where verified and kind='courier'))
  or (not exists(select 1 from public.platform_admins)
      and retailer_id in (select id from public.organizations where verified and kind='retailer')
      and courier_id in (select id from public.assignable_couriers))
);
drop policy retailer_assign_unassigned on public.shipments;
drop policy admin_assign_courier on public.shipments;

create policy resolve_pending_request on public.delivery_requests for update to authenticated
using (status='pending' and shipment_id in (select id from public.shipments
  where recipient_id=(select auth.uid()) or courier_id in (select id from public.organizations where kind='courier' and verified)))
with check (
  (status='withdrawn' and shipment_id in (select id from public.shipments where recipient_id=(select auth.uid())))
  or (status in ('accepted','rejected') and shipment_id in (select id from public.shipments
    where courier_id in (select id from public.organizations where kind='courier' and verified)))
);
drop policy request_decide on public.delivery_requests;
drop policy recipient_withdraw_pending on public.delivery_requests;
-- Retain the unique index on the same user_id column.
drop index public.memberships_user_id_idx;
