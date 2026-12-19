-- Run only against an empty, disposable local PostgreSQL database.
-- The local roles and identity functions stand in for hosted Auth.
-- The baseline models the older tables and policies. All seven newer migrations
-- below run from the application source. No data or credentials are imported.
\set ON_ERROR_STOP on
begin;
do $$ begin
  if current_database()<>'parcelbridge_ci' or to_regnamespace('auth') is not null or
     inet_server_addr() is not null then raise exception 'Local empty test database required'; end if;
end $$;
create role anon;
create role authenticated;
create schema auth;
create schema parcelbridge_private;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('fixture.uid',true),'')::uuid
$$;
create function auth.jwt() returns jsonb language sql stable as $$
  select jsonb_build_object('aal',current_setting('fixture.level',true))
$$;
grant usage on schema auth,public to authenticated;
create table organizations(id uuid primary key,name text,kind text,verified boolean,listed_for_assignment boolean);
create table memberships(user_id uuid unique,organization_id uuid);
create index memberships_user_id_idx on memberships(user_id);
create table platform_admins(user_id uuid primary key);
create table shipments(id uuid primary key default gen_random_uuid(),recipient_id uuid not null references auth.users,
 retailer_id uuid not null,courier_id uuid,reference text,created_at timestamptz default now());
create table delivery_requests(id uuid primary key default gen_random_uuid(),shipment_id uuid references shipments,
 status text default 'pending',instruction text,created_at timestamptz default now(),decided_at timestamptz,decided_by uuid);
create unique index delivery_requests_one_pending_per_shipment on delivery_requests(shipment_id) where status='pending';
create table locker_receipts(id uuid primary key default gen_random_uuid(),shipment_id uuid references shipments,
 request_id uuid references delivery_requests,sender_id uuid,host_id uuid,host_name text,sender_name text,
 created_at timestamptz default now(),decided_at timestamptz,status text default 'pending',
 fee_cents integer generated always as (case when status='confirmed' then 120 else 0 end) stored);
create unique index locker_one_active on locker_receipts(shipment_id) where status<>'declined';
create function public.fixture_decision() returns trigger language plpgsql as $$
begin
  new.decided_at:=now();
  if tg_table_name='delivery_requests' then new.decided_by:=auth.uid(); end if;
  return new;
end $$;
create trigger record_delivery_decision before update on delivery_requests for each row execute function fixture_decision();
create trigger validate_locker_receipt before update on locker_receipts for each row execute function fixture_decision();
grant select on all tables in schema public to authenticated;
grant insert(recipient_id,retailer_id,courier_id,reference),update(courier_id) on shipments to authenticated;
grant insert(shipment_id,instruction),update(status) on delivery_requests to authenticated;
grant insert(shipment_id,request_id,sender_id,host_id),update(status) on locker_receipts to authenticated;
alter table shipments enable row level security;
alter table organizations enable row level security;
alter table memberships enable row level security;
alter table platform_admins enable row level security;
alter table delivery_requests enable row level security;
alter table locker_receipts enable row level security;
-- Placeholders replaced or dropped by the first migration before any tests.
create policy org_read on organizations for select to authenticated using(false);
create policy admin_org_read on organizations for select using(false);
create policy admin_org_verify on organizations for update to authenticated using(false);
create policy admin_org_create on organizations for insert to authenticated with check(false);
create policy admin_membership_create on memberships for insert to authenticated with check(false);
create policy exclusive_shipment_scope on shipments as restrictive for select to authenticated using(false);
create policy shipment_read on shipments for select to authenticated using(false);
create policy admin_shipment_read on shipments for select using(false);
create policy admin_shipment_create on shipments for insert with check(false);
create policy retailer_shipment_create on shipments for insert with check(false);
create policy retailer_assign_unassigned on shipments for update using(false);
create policy admin_assign_courier on shipments for update using(false);
create policy request_decide on delivery_requests for update using(false);
create policy recipient_withdraw_pending on delivery_requests for update using(false);
create policy admin_not_request_creator on public.delivery_requests as RESTRICTIVE for INSERT to authenticated with check ((NOT (EXISTS ( SELECT 1
   FROM platform_admins))));
create policy admin_self_read on public.platform_admins as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
create policy assigned_courier_only_decision on public.delivery_requests as RESTRICTIVE for UPDATE to authenticated using (((status = 'pending'::text) AND (NOT (EXISTS ( SELECT 1
   FROM platform_admins))) AND (((NOT (EXISTS ( SELECT 1
   FROM memberships))) AND (shipment_id IN ( SELECT shipments.id
   FROM shipments
  WHERE (shipments.recipient_id = ( SELECT auth.uid() AS uid))))) OR (shipment_id IN ( SELECT s.id
   FROM ((shipments s
     JOIN memberships m ON ((m.organization_id = s.courier_id)))
     JOIN organizations o ON ((o.id = m.organization_id)))
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND o.verified AND (o.kind = 'courier'::text))))))) with check (((NOT (EXISTS ( SELECT 1
   FROM platform_admins))) AND (((status = 'withdrawn'::text) AND (NOT (EXISTS ( SELECT 1
   FROM memberships))) AND (shipment_id IN ( SELECT shipments.id
   FROM shipments
  WHERE (shipments.recipient_id = ( SELECT auth.uid() AS uid))))) OR ((status = ANY (ARRAY['accepted'::text, 'rejected'::text])) AND (shipment_id IN ( SELECT s.id
   FROM ((shipments s
     JOIN memberships m ON ((m.organization_id = s.courier_id)))
     JOIN organizations o ON ((o.id = m.organization_id)))
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND o.verified AND (o.kind = 'courier'::text))))))));
create policy host_confirmation on public.locker_receipts as PERMISSIVE for UPDATE to authenticated using (((status = 'pending'::text) AND (EXISTS ( SELECT 1
   FROM (memberships m
     JOIN organizations o ON ((o.id = m.organization_id)))
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND (o.id = locker_receipts.host_id) AND o.verified AND (o.kind = 'courier'::text)))))) with check ((status = ANY (ARRAY['confirmed'::text, 'declined'::text])));
create policy member_read on public.memberships as PERMISSIVE for SELECT to authenticated using ((user_id = ( SELECT auth.uid() AS uid)));
create policy participant_read on public.locker_receipts as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM (memberships m
     JOIN organizations o ON ((o.id = m.organization_id)))
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND o.verified AND (o.kind = 'courier'::text) AND (o.id = ANY (ARRAY[locker_receipts.sender_id, locker_receipts.host_id]))))));
create policy recipient_only_request on public.delivery_requests as RESTRICTIVE for INSERT to authenticated with check ((NOT (EXISTS ( SELECT 1
   FROM memberships))));
create policy request_create on public.delivery_requests as PERMISSIVE for INSERT to authenticated with check (((status = 'pending'::text) AND (shipment_id IN ( SELECT shipments.id
   FROM shipments
  WHERE (shipments.recipient_id = ( SELECT auth.uid() AS uid))))));
create policy request_read on public.delivery_requests as PERMISSIVE for SELECT to authenticated using ((shipment_id IN ( SELECT shipments.id
   FROM shipments)));
create policy sender_submit on public.locker_receipts as PERMISSIVE for INSERT to authenticated with check (((status = 'pending'::text) AND (EXISTS ( SELECT 1
   FROM ((shipments s
     JOIN memberships m ON ((m.organization_id = s.courier_id)))
     JOIN delivery_requests d ON ((d.shipment_id = s.id)))
  WHERE ((m.user_id = ( SELECT auth.uid() AS uid)) AND (s.id = locker_receipts.shipment_id) AND (s.courier_id = locker_receipts.sender_id) AND (d.id = locker_receipts.request_id) AND (d.status = 'accepted'::text))))));

\ir ../supabase/migrations/20261218135448_scope_courier_directory.sql
\ir ../supabase/migrations/20261219130519_require_recipient_parcel_approval.sql
\ir ../supabase/migrations/20261219131135_require_partner_locker_permission.sql
\ir ../supabase/migrations/20261219131504_courier_locker_statements.sql
\ir ../supabase/migrations/20261219131812_retailer_request_metrics.sql
\ir ../supabase/migrations/20261219132141_account_notification_inbox.sql

\ir ../supabase/migrations/20261219133428_manual_pilot_invoice_tests.sql
create function public.fixture_id(n integer) returns uuid language sql immutable as $$
  select ('00000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid
$$;
create function public.expect(ok boolean, description text) returns void language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'FAIL %',description; end if;
  raise notice 'PASS %',description;
end $$;
insert into auth.users select fixture_id(n) from generate_series(1,7) n;
insert into organizations values
 (fixture_id(12),'Store','retailer',true,false),(fixture_id(13),'Courier','courier',true,true),
 (fixture_id(14),'Host','courier',true,true),(fixture_id(15),'Other store','retailer',true,false);
insert into memberships select fixture_id(n),fixture_id(n+10) from generate_series(2,5) n;
insert into platform_admins values(fixture_id(7));
set local role authenticated;
select set_config('fixture.uid',fixture_id(1)::text,true);
insert into parcel_approvals(retailer_id,reference) values(fixture_id(12),'TEST-42') returning code as link \gset
select set_config('fixture.uid',fixture_id(2)::text,true);
select expect((select count(*)=0 from parcel_approvals),'store cannot read codes');
select expect((select count(*)=2 from assignable_couriers),'verified retailer sees listed partners');
insert into shipments(link_code,retailer_id,reference) values(:'link',fixture_id(12),'TEST-42') returning id as shipment \gset
select expect((select recipient_id=fixture_id(1) and link_code is null from shipments),'single use link resolves correct account');
update shipments set courier_id=fixture_id(13) where id=:'shipment';
select expect((select courier_assigned_at is not null from shipments),'assignment timestamp recorded');
select set_config('fixture.uid',fixture_id(1)::text,true);
select expect((select count(*)=0 from parcel_approvals),'code consumed');
insert into delivery_requests(shipment_id,instruction,allow_partner_locker)
 values(:'shipment','Fictional test locker',true) returning id as request \gset
select expect((select count(*)=2 from notification_inbox where not is_read),'recipient inbox');
insert into notification_reads(user_id,event_key) select viewer_id,event_key from notification_inbox;
select expect((select count(*)=0 from notification_inbox where not is_read),'read markers persist');
select set_config('fixture.uid',fixture_id(6)::text,true);
select expect(not exists(select from shipments) and not exists(select from delivery_requests)
 and not exists(select from notification_inbox),'other recipient isolated');
select set_config('fixture.uid',fixture_id(5)::text,true);
select expect(not exists(select from shipments) and not exists(select from retailer_request_metrics),'other retailer isolated');
select set_config('fixture.uid',fixture_id(3)::text,true);
select expect((select count(*)=2 from notification_inbox where not is_read),'courier has independent read state');
update delivery_requests set status='accepted' where id=:'request';
select expect((select status='accepted' from delivery_requests),'assigned courier decides');
insert into locker_receipts(shipment_id,request_id,sender_id,host_id)
 values(:'shipment',:'request',fixture_id(13),fixture_id(14));
select set_config('fixture.uid',fixture_id(4)::text,true);
select expect(not exists(select from shipments) and not exists(select from delivery_requests)
 and (select count(*)=1 from locker_receipts),'locker partner sees receipt only');
update locker_receipts set status='confirmed' where status='pending';
select expect((select partners->0->>'earned'='120' from locker_statements where period_key='all'),'host earns simulated fee');
select set_config('fixture.uid',fixture_id(3)::text,true);
select expect((select partners->0->>'owed'='120' from locker_statements where period_key='all'),'sender owes matching fee');
select set_config('fixture.uid',fixture_id(2)::text,true);
select expect((select accepted=1 and timed=1 from retailer_request_metrics where period_key='all'),'store analytics');
select set_config('fixture.uid',fixture_id(1)::text,true);
select expect((select count(*)=1 from notification_inbox where not is_read and kind='request_accepted'),'decision becomes unread');
select set_config('fixture.uid',fixture_id(7)::text,true);
select set_config('fixture.level','aal1',true);
select expect(not exists(select from shipments) and not exists(select from organizations),'admin locked before MFA');
select set_config('fixture.level','aal2',true);
select expect((select count(*)=1 from shipments) and not exists(select from notification_inbox),'MFA administrator scope');
insert into pilot_invoice_tests(retailer_id) values(fixture_id(12));
select expect((select status='draft' and amount_cents=9900 from pilot_invoice_tests),'fixed test price');
do $$ begin
  begin
    update pilot_invoice_tests set status='paid_test';
    raise exception 'Unexpected transition';
  exception when raise_exception then if sqlerrm<>'Invalid test invoice transition' then raise; end if;
  end;
  begin
    insert into pilot_invoice_tests(retailer_id) values(fixture_id(12));
    raise exception 'Duplicate draft';
  exception when unique_violation then null;
  end;
end $$;
select set_config('fixture.uid',fixture_id(2)::text,true);
select expect(not exists(select from pilot_invoice_tests),'draft private to admin');
select set_config('fixture.uid',fixture_id(7)::text,true);
update pilot_invoice_tests set status='shared_test';
select set_config('fixture.level','aal1',true);
select expect(not exists(select from pilot_invoice_tests),'invoice admin requires MFA');
select set_config('fixture.uid',fixture_id(2)::text,true);
update pilot_invoice_tests set status='paid_test';
select expect((select status='shared_test' and shared_at is not null from pilot_invoice_tests),'retailer reads but cannot change sample');
select set_config('fixture.uid',fixture_id(3)::text,true);
select expect(not exists(select from pilot_invoice_tests),'courier excluded from test invoices');
select set_config('fixture.uid',fixture_id(5)::text,true);
select expect(not exists(select from pilot_invoice_tests),'other store excluded from test invoices');
select set_config('fixture.uid',fixture_id(1)::text,true);
select expect(not exists(select from pilot_invoice_tests),'recipient excluded from test invoices');
select set_config('fixture.uid',fixture_id(7)::text,true);
select set_config('fixture.level','aal2',true);
update pilot_invoice_tests set status='paid_test';
update pilot_invoice_tests set status='void_test';
select expect((select status='paid_test' and closed_at is not null from pilot_invoice_tests),'simulated payment final');
insert into pilot_invoice_tests(retailer_id) values(fixture_id(12));
update pilot_invoice_tests set status='void_test' where status='draft';
select set_config('fixture.uid',fixture_id(2)::text,true);
select expect((select count(*)=1 from pilot_invoice_tests),'void draft stays private');
rollback;
