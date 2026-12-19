-- Current status per item. A change creates a different read key.
create view public.notification_events with (security_invoker=true,security_barrier=true) as
with events as (
  select 'shipment:'||s.id::text||case when s.courier_id is null then ':linked' else ':assigned' end as event_key,
    case when s.courier_id is null then 'linked' else 'assigned' end as kind,
    s.reference as label,coalesce(s.courier_assigned_at,s.created_at) as occurred_at
  from public.shipments s
  union all
  select 'request:'||d.id::text||':'||d.status,'request_'||d.status,
    s.reference,coalesce(d.decided_at,d.created_at)
  from public.delivery_requests d join public.shipments s on s.id=d.shipment_id
  union all
  select 'receipt:'||r.id::text||':'||r.status,'receipt_'||r.status,
    case when r.host_id=m.organization_id then 'From '||r.sender_name else 'To '||r.host_name end,
    coalesce(r.decided_at,r.created_at)
  from public.locker_receipts r join public.memberships m
    on m.organization_id in (r.sender_id,r.host_id) and m.user_id=(select auth.uid())
)
select (select auth.uid()) as viewer_id,event_key,kind,label,occurred_at
from events
where (select auth.uid()) is not null and not exists(select 1 from public.platform_admins);
revoke all on public.notification_events from public,anon,authenticated;
grant select on public.notification_events to authenticated;

create table public.notification_reads (
 user_id uuid not null references auth.users(id) on delete cascade,
 event_key text not null check(length(event_key) between 1 and 100),
 read_at timestamptz not null default now(),
 primary key(user_id,event_key)
);
alter table public.notification_reads enable row level security;
revoke all on public.notification_reads from public,anon,authenticated;
grant select,insert(user_id,event_key) on public.notification_reads to authenticated;
create policy read_own_markers on public.notification_reads for select to authenticated
using (user_id=(select auth.uid()));
create policy mark_visible_event on public.notification_reads for insert to authenticated
with check (user_id=(select auth.uid()) and exists (
 select 1 from public.notification_events e where e.event_key=notification_reads.event_key
   and e.viewer_id=notification_reads.user_id
));

create view public.notification_inbox with (security_invoker=true,security_barrier=true) as
select e.viewer_id,e.event_key,e.kind,e.label,e.occurred_at,(r.read_at is not null) as is_read
from public.notification_events e left join public.notification_reads r
 on r.user_id=e.viewer_id and r.event_key=e.event_key;
revoke all on public.notification_inbox from public,anon,authenticated;
grant select on public.notification_inbox to authenticated;
