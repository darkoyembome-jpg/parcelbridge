-- Development receipts only. One confirmed locker service per parcel.
create table public.locker_receipts (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id),
  request_id uuid not null references public.delivery_requests(id),
  sender_id uuid not null references public.organizations(id),
  host_id uuid not null references public.organizations(id),
  sender_name text not null,
  host_name text not null,
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  fee_cents integer generated always as (case when status = 'confirmed' then 120 else 0 end) stored,
  check (sender_id <> host_id),
  check ((status = 'pending') = (decided_at is null))
);
create unique index locker_one_active on public.locker_receipts(shipment_id) where status <> 'declined';
create index locker_sender on public.locker_receipts(sender_id);
create index locker_host on public.locker_receipts(host_id);
create index locker_request on public.locker_receipts(request_id);
create index locker_shipment on public.locker_receipts(shipment_id);
alter table public.locker_receipts enable row level security;
revoke all on public.locker_receipts from public, anon, authenticated;
grant select, insert (shipment_id, request_id, sender_id, host_id), update (status)
  on public.locker_receipts to authenticated;

create policy participant_read on public.locker_receipts for select to authenticated
using (exists (
  select 1 from public.memberships m join public.organizations o on o.id = m.organization_id
  where m.user_id = (select auth.uid()) and o.verified and o.kind = 'courier'
    and o.id in (sender_id,host_id)
));
create policy sender_submit on public.locker_receipts for insert to authenticated
with check (
  status = 'pending' and exists (
    select 1 from public.shipments s
    join public.memberships m on m.organization_id = s.courier_id
    join public.delivery_requests d on d.shipment_id = s.id
    where m.user_id = (select auth.uid()) and s.id = locker_receipts.shipment_id
      and s.courier_id = sender_id and d.id = request_id and d.status = 'accepted'
  )
);
create policy host_confirmation on public.locker_receipts for update to authenticated
using (status = 'pending' and exists (
  select 1 from public.memberships m join public.organizations o on o.id = m.organization_id
  where m.user_id = (select auth.uid()) and o.id = host_id and o.verified and o.kind = 'courier'
))
with check (status in ('confirmed','declined'));

-- Only this trigger can look up the other operator, without opening the
-- organization directory or exposing recipient information to the host.
create function parcelbridge_private.validate_locker_receipt()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or exists (select 1 from public.platform_admins where user_id = auth.uid()) then
    raise exception 'Courier account required';
  end if;
  if tg_op = 'INSERT' then
    select o.name into new.sender_name from public.organizations o
      join public.memberships m on m.organization_id = o.id
      where o.id = new.sender_id and m.user_id = auth.uid() and o.verified and o.kind = 'courier';
    if new.sender_name is null or not exists (
      select 1 from public.shipments s where s.id = new.shipment_id and s.courier_id = new.sender_id
    ) then raise exception 'Invalid shipment'; end if;
    if new.request_id is distinct from (
      select d.id from public.delivery_requests d where d.shipment_id = new.shipment_id
      order by d.created_at desc, d.id desc limit 1
    ) then raise exception 'Refresh the shipment'; end if;
    select name into new.host_name from public.organizations
      where id = new.host_id and verified and kind = 'courier';
    if new.host_name is null then raise exception 'Invalid locker partner'; end if;
  else
    if old.status <> 'pending' or new.status not in ('confirmed','declined') then
      raise exception 'Receipt already closed';
    end if;
    new.decided_at := now();
  end if;
  return new;
end;
$$;
revoke all on function parcelbridge_private.validate_locker_receipt() from public, anon, authenticated;
create trigger validate_locker_receipt before insert or update on public.locker_receipts
for each row execute function parcelbridge_private.validate_locker_receipt();
