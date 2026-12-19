alter table public.delivery_requests add column allow_partner_locker boolean not null default false;
grant insert(allow_partner_locker) on public.delivery_requests to authenticated;

-- Keep the existing identity, assignment, decision and fee controls.
-- Run after validate_locker_receipt. Decline stays possible for stale requests.
create function parcelbridge_private.verify_locker_permission()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.status='declined' and tg_op='UPDATE' then return new; end if;
  if not exists (
    select 1 from public.shipments s
    join public.organizations sender on sender.id=s.courier_id
    join public.organizations host on host.id=new.host_id
    join lateral (
      select d.id,d.status,d.allow_partner_locker
      from public.delivery_requests d where d.shipment_id=s.id
      order by d.created_at desc,d.id desc limit 1
    ) latest on latest.id=new.request_id
    where s.id=new.shipment_id and s.courier_id=new.sender_id
      and sender.kind='courier' and sender.verified
      and host.kind='courier' and host.verified and sender.id<>host.id
      and latest.status='accepted' and latest.allow_partner_locker
  ) then raise exception 'Current approval for partner lockers required'; end if;
  return new;
end $$;
revoke all on function parcelbridge_private.verify_locker_permission() from public,anon,authenticated;
create trigger verify_locker_permission before insert or update on public.locker_receipts
for each row execute function parcelbridge_private.verify_locker_permission();

create policy exclude_admin_locker_access on public.locker_receipts
as restrictive for all to authenticated
using (not exists(select 1 from public.platform_admins))
with check (not exists(select 1 from public.platform_admins));
