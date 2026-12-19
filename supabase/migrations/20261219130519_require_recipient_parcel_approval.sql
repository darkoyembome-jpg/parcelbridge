create table public.parcel_approvals (
  recipient_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  code uuid not null unique default gen_random_uuid(),
  retailer_id uuid not null references public.organizations(id),
  retailer_name text not null,
  reference text not null check(length(btrim(reference)) between 1 and 100),
  expires_at timestamptz not null default (now()+interval '30 minutes')
);
create index approval_retailer_idx on public.parcel_approvals(retailer_id);
alter table public.parcel_approvals enable row level security;
revoke all on public.parcel_approvals from public,anon,authenticated;
grant select,delete on public.parcel_approvals to authenticated;
grant insert(retailer_id,reference) on public.parcel_approvals to authenticated;
create policy manage_own_approval on public.parcel_approvals for all to authenticated
using (recipient_id=(select auth.uid()) and not exists(select 1 from public.memberships)
  and not exists(select 1 from public.platform_admins))
with check (recipient_id=(select auth.uid()) and not exists(select 1 from public.memberships)
  and not exists(select 1 from public.platform_admins));

create function parcelbridge_private.prepare_approval() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.recipient_id is distinct from auth.uid()
    or exists(select 1 from public.memberships where user_id=auth.uid())
    or exists(select 1 from public.platform_admins where user_id=auth.uid())
  then raise exception 'Recipient account required'; end if;
  select name into new.retailer_name from public.organizations
    where id=new.retailer_id and verified and kind='retailer';
  if not found then raise exception 'Verified retailer required'; end if;
  new.reference:=btrim(new.reference);
  delete from public.parcel_approvals where recipient_id=auth.uid() and expires_at<=clock_timestamp();
  return new;
end $$;
revoke all on function parcelbridge_private.prepare_approval() from public,anon,authenticated;
create trigger prepare_parcel_approval before insert on public.parcel_approvals
for each row execute function parcelbridge_private.prepare_approval();

-- This input column is cleared before storage. The existing shipment policies still apply.
alter table public.shipments add column link_code uuid check(link_code is null);
revoke insert(recipient_id) on public.shipments from authenticated;
grant insert(link_code) on public.shipments to authenticated;
create function parcelbridge_private.consume_approval() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.link_code is null or new.recipient_id is not null then
    raise exception 'Parcel approval required';
  end if;
  new.reference:=btrim(new.reference);
  delete from public.parcel_approvals a
    where a.code=new.link_code and a.retailer_id=new.retailer_id
      and a.reference=new.reference and a.expires_at>clock_timestamp()
      and not exists(select 1 from public.memberships m where m.user_id=a.recipient_id)
      and not exists(select 1 from public.platform_admins p where p.user_id=a.recipient_id)
      and exists(select 1 from public.organizations o where o.id=a.retailer_id and o.verified and o.kind='retailer')
      and (exists(select 1 from public.memberships m where m.user_id=auth.uid() and m.organization_id=a.retailer_id)
        or (exists(select 1 from public.platform_admins p where p.user_id=auth.uid()) and auth.jwt()->>'aal'='aal2'))
    returning a.recipient_id into new.recipient_id;
  if not found then raise exception 'Parcel approval unavailable'; end if;
  new.link_code:=null;
  return new;
end $$;
revoke all on function parcelbridge_private.consume_approval() from public,anon,authenticated;
create trigger require_parcel_approval before insert on public.shipments
for each row execute function parcelbridge_private.consume_approval();
