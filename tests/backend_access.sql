-- Read-only deployment checks. No user identity is supplied.
begin read only;
select
  (select count(*)=10 and bool_and(relrowsecurity)
   from pg_class where relnamespace='public'::regnamespace and relname in
   ('shipments','profiles','organizations','memberships','platform_admins',
    'parcel_approvals','delivery_requests','locker_receipts','notification_reads','pilot_invoice_tests')) as all_tables_protected,
  not exists(select from pg_class where relnamespace='public'::regnamespace
    and relkind in ('r','v') and (has_any_column_privilege('anon',oid,'SELECT,INSERT,UPDATE')
      or has_table_privilege('anon',oid,'DELETE,TRUNCATE'))) as no_anonymous_access,
  not has_column_privilege('authenticated','public.shipments','recipient_id','INSERT,UPDATE')
    and has_column_privilege('authenticated','public.shipments','link_code','INSERT')
    as code_required,
  not has_column_privilege('authenticated','public.parcel_approvals','expires_at','INSERT,UPDATE')
    and not has_column_privilege('authenticated','public.parcel_approvals','code','INSERT,UPDATE')
    as server_issued_codes,
  not has_column_privilege('authenticated','public.delivery_requests','instruction','UPDATE')
    and not has_column_privilege('authenticated','public.delivery_requests','decided_by','INSERT,UPDATE')
    and not has_column_privilege('authenticated','public.delivery_requests','status','INSERT')
    and has_column_privilege('authenticated','public.delivery_requests','status','UPDATE')
    as decision_columns_protected,
  exists(select from pg_index where indexrelid='public.delivery_requests_one_pending_per_shipment'::regclass
    and indisunique and indisvalid and pg_get_expr(indpred,indrelid) like '%pending%') as one_pending_request,
  (select count(*)=3 from pg_trigger where tgenabled in ('O','A') and (tgrelid,tgname) in
    (('public.parcel_approvals'::regclass,'prepare_parcel_approval'),
     ('public.shipments'::regclass,'require_parcel_approval'),
     ('public.delivery_requests'::regclass,'record_delivery_decision'))) as triggers_enabled,
  (select count(*)=2 from pg_policies where schemaname='public' and permissive='RESTRICTIVE'
    and (tablename,policyname) in (('shipments','exclusive_shipment_scope'),
    ('delivery_requests','assigned_courier_only_decision'))) as role_restrictions_present,
  exists(select from information_schema.columns where table_schema='public'
    and table_name='delivery_requests' and column_name='allow_partner_locker'
    and column_default='false' and is_nullable='NO')
    and has_column_privilege('authenticated','public.delivery_requests','allow_partner_locker','INSERT')
    and not has_column_privilege('authenticated','public.delivery_requests','allow_partner_locker','UPDATE')
    as locker_permission_opt_in,
  exists(select from pg_trigger where tgrelid='public.locker_receipts'::regclass
    and tgname='verify_locker_permission' and tgenabled='O')
    and exists(select from pg_policies where schemaname='public' and tablename='locker_receipts'
    and policyname='exclude_admin_locker_access' and permissive='RESTRICTIVE') as locker_guard_enabled,
  not has_column_privilege('authenticated','public.locker_receipts','fee_cents','INSERT,UPDATE')
    and not has_column_privilege('authenticated','public.locker_receipts','host_id','UPDATE')
    and not has_column_privilege('authenticated','public.locker_receipts','status','INSERT')
    as receipt_fields_protected,
  exists(select from pg_class where oid='public.locker_statements'::regclass
    and reloptions @> array['security_invoker=true','security_barrier=true'])
    and not has_any_column_privilege('anon','public.locker_statements','SELECT')
    and has_table_privilege('authenticated','public.locker_statements','SELECT')
    and not has_table_privilege('authenticated','public.locker_statements','INSERT,UPDATE,DELETE')
    as statements_read_only,
  exists(select from pg_class where oid='public.retailer_request_metrics'::regclass
    and reloptions @> array['security_invoker=true','security_barrier=true'])
    and not has_any_column_privilege('anon','public.retailer_request_metrics','SELECT')
    and has_table_privilege('authenticated','public.retailer_request_metrics','SELECT')
    and not has_table_privilege('authenticated','public.retailer_request_metrics','INSERT,UPDATE,DELETE')
    as retailer_metrics_read_only,
  exists(select from pg_trigger where tgrelid='public.shipments'::regclass
    and tgname='stamp_courier_assignment' and tgenabled='O')
    and not has_column_privilege('authenticated','public.shipments','courier_assigned_at','INSERT,UPDATE')
    and has_column_privilege('authenticated','public.shipments','courier_assigned_at','SELECT')
    as assignment_time_protected,
  (select count(*)=2 and bool_and(reloptions @> array['security_invoker=true','security_barrier=true']
      and has_table_privilege('authenticated',oid,'SELECT')
      and not has_table_privilege('authenticated',oid,'INSERT,UPDATE,DELETE'))
    from pg_class where relnamespace='public'::regnamespace and relname in ('notification_events','notification_inbox'))
    as inbox_views_restricted,
  (select count(*)=2 from pg_policies where schemaname='public' and tablename='notification_reads'
    and policyname in ('read_own_markers','mark_visible_event'))
    and not has_column_privilege('authenticated','public.notification_reads','read_at','INSERT,UPDATE')
    and not has_any_column_privilege('authenticated','public.notification_reads','UPDATE')
    and not has_table_privilege('authenticated','public.notification_reads','DELETE')
    as read_markers_protected,
  (select count(*)=3 from pg_policies where schemaname='public' and tablename='pilot_invoice_tests')
    and exists(select from pg_trigger where tgrelid='public.pilot_invoice_tests'::regclass
      and tgname='guard_test_invoice' and tgenabled='O') as test_invoice_guard,
  not has_column_privilege('authenticated','public.pilot_invoice_tests','amount_cents','INSERT,UPDATE')
    and not has_column_privilege('authenticated','public.pilot_invoice_tests','retailer_id','UPDATE')
    and not has_column_privilege('authenticated','public.pilot_invoice_tests','shared_at','INSERT,UPDATE')
    and not has_table_privilege('authenticated','public.pilot_invoice_tests','DELETE')
    as test_invoice_fields_protected;
rollback;
