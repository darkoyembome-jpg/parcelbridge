-- Synthetic query inputs test the view math without modifying records or auth.
with memberships(user_id,organization_id) as (values ('alice','A'),('bob','B'),('admin','D'),('denied','E'),('driver','C')),
organizations(id,kind,verified) as (values ('A','retailer',true),('B','retailer',true),('C','courier',true),('D','retailer',true),('E','retailer',false)),
platform_admins(user_id) as (values ('admin')),
shipments(id,retailer_id,courier_id,courier_assigned_at) as (values
 (1,'A','C','2026-12-01 01:00+00'::timestamptz),(2,'A',null,null),(3,'B','C',null),
 (4,'D','C',null),(5,'E','C',null),(6,'C','C',null)),
delivery_requests(shipment_id,status,created_at,decided_at) as (values
 (1,'accepted','2026-11-30 23:59+00'::timestamptz,'2026-12-01 01:02+00'::timestamptz),
 (1,'rejected','2026-12-01 02:00+00','2026-12-01 02:04+00'),
 (1,'withdrawn','2026-12-01 03:00+00','2026-12-01 05:00+00'),
 (1,'pending','2026-12-02 00:00+00',null),(2,'pending','2026-12-02 00:00+00',null),
 (3,'accepted','2026-12-02 00:00+00','2026-12-03 00:00+00'),
 (4,'pending','2026-12-02 00:00+00',null),(5,'pending','2026-12-02 00:00+00',null),
 (6,'pending','2026-12-02 00:00+00',null)),
test_users(uid) as (values ('alice'),('bob'),('driver'),('admin'),('denied'),('anonymous')),
results as (select uid,metrics.* from test_users cross join lateral (
with activity as (
  select s.retailer_id, s.id as shipment_id, s.courier_id, d.status,
    to_char(d.created_at at time zone 'UTC','YYYY-MM') as month_key,
    case when d.status in ('accepted','rejected') and s.courier_id is not null
      and s.courier_assigned_at is not null
      and d.decided_at>=greatest(d.created_at,s.courier_assigned_at)
      then extract(epoch from d.decided_at-greatest(d.created_at,s.courier_assigned_at))
    end as response_seconds
  from memberships m
  join organizations o on o.id=m.organization_id and o.kind='retailer' and o.verified
  join shipments s on s.retailer_id=o.id
  join delivery_requests d on d.shipment_id=s.id
  where m.user_id=test_users.uid
    and not exists(select 1 from platform_admins a where a.user_id=m.user_id)
)
select retailer_id,coalesce(month_key,'all') as period_key,
  count(*) as total,count(distinct shipment_id) as parcels,
  count(*) filter(where status='pending') as pending,
  count(*) filter(where status='pending' and courier_id is null) as unassigned,
  count(*) filter(where status='withdrawn') as withdrawn,
  count(*) filter(where status='accepted') as accepted,
  count(*) filter(where status='rejected') as rejected,
  count(response_seconds) as timed,
  round(percentile_cont(0.5) within group (order by response_seconds::double precision))::bigint as median_seconds
from activity group by grouping sets ((retailer_id,month_key),(retailer_id))
) metrics)
select count(*)=5 and bool_and((uid='alice' and retailer_id='A') or (uid='bob' and retailer_id='B')) as scoped,
 exists(select from results where uid='alice' and period_key='all' and total=5 and parcels=2
   and pending=2 and unassigned=1 and accepted=1 and rejected=1 and withdrawn=1) as counts_correct,
 exists(select from results where uid='alice' and period_key='all' and timed=2 and median_seconds=180) as median_correct,
 exists(select from results where uid='alice' and period_key='2026-11' and total=1 and median_seconds=120) as late_assignment,
 exists(select from results where uid='alice' and period_key='2026-12' and total=4 and median_seconds=240) as later_request,
 exists(select from results where uid='bob' and period_key='all' and total=1 and timed=0 and median_seconds is null) as missing_timestamp
from results;
