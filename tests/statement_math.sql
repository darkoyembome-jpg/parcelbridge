-- Fictional rows exercise the aggregation with no writes or account changes.
-- This fixture replaces source tables and user lookup. It does not test RLS.
with memberships(user_id,organization_id) as (values ('alice','A'),('bob','B'),('chris','C'),('admin','D'),('denied','E')),
organizations(id,kind,verified) as (values ('A','courier',true),('B','courier',true),('C','courier',true),('D','courier',true),('E','courier',false)),
platform_admins(user_id) as (values ('admin')),
locker_receipts(id,sender_id,host_id,sender_name,host_name,fee_cents,status,decided_at) as (values
 (1,'A','B','Alpha','Beta',120,'confirmed','2026-11-30 23:59+00'::timestamptz),
 (2,'B','A','Beta','Alpha',120,'confirmed','2026-12-01 00:00+00'),
 (3,'A','C','Alpha','Gamma',120,'confirmed','2026-12-02 00:00+00'),
 (4,'A','B','Alpha','Beta',999,'pending',null),
 (5,'C','A','Gamma','Alpha',999,'declined','2026-12-02 00:00+00'),
 (6,'D','E','Admin','Disabled',120,'confirmed','2026-12-02 00:00+00')),
test_users(uid) as (values ('alice'),('bob'),('chris'),('anonymous'),('admin'),('denied'))
, results as (select uid,statement.* from test_users cross join lateral (
with activity as (
  select m.organization_id as courier_id,
    case when r.sender_id=m.organization_id then r.host_id else r.sender_id end as partner_id,
    case when r.sender_id=m.organization_id then r.host_name else r.sender_name end as partner_name,
    case when r.host_id=m.organization_id then r.fee_cents else 0 end as earned,
    case when r.sender_id=m.organization_id then r.fee_cents else 0 end as owed,
    to_char(r.decided_at at time zone 'UTC','YYYY-MM') as month_key,
    r.decided_at,r.id
  from memberships m
  join organizations o on o.id=m.organization_id and o.kind='courier' and o.verified
  join locker_receipts r on m.organization_id in (r.sender_id,r.host_id)
  where m.user_id=test_users.uid and r.status='confirmed' and r.decided_at is not null
    and not exists (select 1 from platform_admins a where a.user_id=m.user_id)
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
from balances group by courier_id,period_key
) statement ), rows_by_partner as (
 select uid,period_key,p->>'id' partner,(p->>'confirmed')::integer n,
   (p->>'earned')::integer earned,(p->>'owed')::integer owed
 from results cross join lateral jsonb_array_elements(partners) p
)
select count(*) filter(where uid in ('anonymous','admin','denied'))=0 excluded_roles,
 sum(n) filter(where period_key='all')=6 confirmed_only,
 sum(earned) filter(where period_key='all')=360 and sum(owed) filter(where period_key='all')=360 reconciled,
 sum(earned-owed) filter(where period_key='all' and uid='alice')=-120 sender_net,
 sum(earned-owed) filter(where period_key='all' and uid='chris')=120 host_net,
 sum(earned-owed) filter(where period_key='all' and uid='bob')=0 balanced,
 sum(earned-owed) filter(where period_key='2026-11' and uid='alice' and partner='B')=-120 and
 sum(earned-owed) filter(where period_key='2026-12' and uid='alice' and partner='B')=120 utc_split
from rows_by_partner;
