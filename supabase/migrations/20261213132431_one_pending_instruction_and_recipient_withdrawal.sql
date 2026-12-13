create unique index delivery_requests_one_pending_per_shipment
  on public.delivery_requests (shipment_id) where status = 'pending';

alter table public.delivery_requests
  drop constraint delivery_requests_status_check,
  drop constraint decision_consistency,
  add constraint delivery_requests_status_check
    check (status in ('pending', 'accepted', 'rejected', 'withdrawn')),
  add constraint decision_consistency check (
    (status = 'pending' and decided_at is null and decided_by is null)
    or (status in ('accepted','rejected','withdrawn') and decided_at is not null and decided_by is not null)
  );

create or replace function parcelbridge_private.record_decision()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.status <> 'pending' or new.status not in ('accepted','rejected','withdrawn')
     or auth.uid() is null then
    raise exception 'Invalid decision';
  end if;
  new.decided_at := now();
  new.decided_by := auth.uid();
  return new;
end;
$$;

-- The restrictive policy binds the result to the actor even if another
-- permissive policy matches. Only the assigned courier can decide a request.
alter policy assigned_courier_only_decision on public.delivery_requests
using (
  status = 'pending' and not exists (select 1 from public.platform_admins)
  and (
    (not exists (select 1 from public.memberships) and shipment_id in (
      select id from public.shipments where recipient_id = (select auth.uid())
    ))
    or shipment_id in (
      select s.id from public.shipments s
      join public.memberships m on m.organization_id = s.courier_id
      join public.organizations o on o.id = m.organization_id
      where m.user_id = (select auth.uid()) and o.verified and o.kind = 'courier'
    )
  )
)
with check (
  not exists (select 1 from public.platform_admins)
  and (
    (status = 'withdrawn' and not exists (select 1 from public.memberships)
      and shipment_id in (select id from public.shipments where recipient_id = (select auth.uid())))
    or (status in ('accepted','rejected') and shipment_id in (
      select s.id from public.shipments s
      join public.memberships m on m.organization_id = s.courier_id
      join public.organizations o on o.id = m.organization_id
      where m.user_id = (select auth.uid()) and o.verified and o.kind = 'courier'
    ))
  )
);

create policy recipient_withdraw_pending on public.delivery_requests
for update to authenticated
using (status = 'pending' and shipment_id in (
  select id from public.shipments where recipient_id = (select auth.uid())
))
with check (status = 'withdrawn' and shipment_id in (
  select id from public.shipments where recipient_id = (select auth.uid())
));
