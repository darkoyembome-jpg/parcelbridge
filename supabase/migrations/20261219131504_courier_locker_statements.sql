-- Aggregate before API pagination. Both the view and its source tables use caller permissions.
create view public.locker_statements with (security_invoker=true,security_barrier=true) as
with activity as (
  select m.organization_id as courier_id,
    case when r.sender_id=m.organization_id then r.host_id else r.sender_id end as partner_id,
    case when r.sender_id=m.organization_id then r.host_name else r.sender_name end as partner_name,
    case when r.host_id=m.organization_id then r.fee_cents else 0 end as earned,
    case when r.sender_id=m.organization_id then r.fee_cents else 0 end as owed,
    to_char(r.decided_at at time zone 'UTC','YYYY-MM') as month_key,
    r.decided_at,r.id
  from public.memberships m
  join public.organizations o on o.id=m.organization_id and o.kind='courier' and o.verified
  join public.locker_receipts r on m.organization_id in (r.sender_id,r.host_id)
  where m.user_id=(select auth.uid()) and r.status='confirmed' and r.decided_at is not null
    and not exists (select 1 from public.platform_admins a where a.user_id=m.user_id)
), balances as (
  select courier_id,partner_id,coalesce(month_key,'all') as period_key,
    (array_agg(partner_name order by decided_at desc,id desc))[1] as partner_name,
    count(*) as confirmations,sum(earned) as earned_cents,sum(owed) as owed_cents
  from activity
  group by grouping sets ((courier_id,partner_id,month_key),(courier_id,partner_id))
)
select courier_id,period_key,
  jsonb_agg(jsonb_build_object('id',partner_id,'name',partner_name,'confirmed',confirmations,
    'earned',earned_cents,'owed',owed_cents) order by partner_name,partner_id) as partners
from balances group by courier_id,period_key;
revoke all on public.locker_statements from public,anon,authenticated;
grant select on public.locker_statements to authenticated;
