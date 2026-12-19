-- Sandbox records only. No payment references, bank data, outbound jobs or real invoice numbering.
create table public.pilot_invoice_tests(
 id uuid primary key default gen_random_uuid(),
 retailer_id uuid not null references public.organizations(id),
 retailer_name text not null,
 amount_cents integer not null default 9900 check(amount_cents=9900),
 created_at timestamptz not null default now(),
 starts_on date not null default ((now() at time zone 'Europe/Berlin')::date),
 status text not null default 'draft' check(status in ('draft','shared_test','paid_test','void_test')),
 shared_at timestamptz,
 closed_at timestamptz,
 check((status='draft' and shared_at is null and closed_at is null)
    or (status='shared_test' and shared_at is not null and closed_at is null)
    or (status='paid_test' and shared_at is not null and closed_at is not null)
    or (status='void_test' and closed_at is not null))
);
create index pilot_test_retailer on public.pilot_invoice_tests(retailer_id,created_at desc);
create unique index pilot_test_one_open on public.pilot_invoice_tests(retailer_id)
  where status in ('draft','shared_test');
alter table public.pilot_invoice_tests enable row level security;
revoke all on public.pilot_invoice_tests from public,anon,authenticated;
grant select,insert(retailer_id),update(status) on public.pilot_invoice_tests to authenticated;
create policy pilot_test_view on public.pilot_invoice_tests for select to authenticated using (
  (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2')
  or (shared_at is not null and not exists(select 1 from public.platform_admins)
    and retailer_id in (select o.id from public.organizations o join public.memberships m on m.organization_id=o.id
      where o.kind='retailer' and o.verified and m.user_id=(select auth.uid())))
);
create policy pilot_test_create on public.pilot_invoice_tests for insert to authenticated with check (
  exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2' and status='draft'
);
create policy pilot_test_change on public.pilot_invoice_tests for update to authenticated using (
  exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2'
  and status in ('draft','shared_test')
) with check (exists(select 1 from public.platform_admins) and (select auth.jwt())->>'aal'='aal2');

create function parcelbridge_private.guard_test_invoice() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if not exists(select 1 from public.platform_admins where user_id=auth.uid())
     or (auth.jwt()->>'aal') is distinct from 'aal2' then raise exception 'Verified admin required'; end if;
  if tg_op='INSERT' then
    select o.name into new.retailer_name from public.organizations o
      where o.id=new.retailer_id and o.kind='retailer' and o.verified;
    if not found or new.status<>'draft' then raise exception 'Verified retailer required'; end if;
  elsif old.status='draft' and new.status='shared_test' then
    if not exists(select 1 from public.organizations o where o.id=old.retailer_id and o.verified and o.kind='retailer')
      then raise exception 'Retailer no longer verified'; end if;
    new.shared_at:=now();
  elsif (old.status='shared_test' and new.status='paid_test')
      or (old.status in ('draft','shared_test') and new.status='void_test') then
    new.closed_at:=now();
  else raise exception 'Invalid test invoice transition';
  end if;
  return new;
end $$;
revoke all on function parcelbridge_private.guard_test_invoice() from public,anon,authenticated;
create trigger guard_test_invoice before insert or update on public.pilot_invoice_tests
for each row execute function parcelbridge_private.guard_test_invoice();
