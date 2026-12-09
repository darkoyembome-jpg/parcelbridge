alter table public.delivery_requests
  add column decline_reason text,
  add constraint delivery_requests_decline_reason_check check (
    decline_reason is null or (
      status = 'rejected' and decline_reason in (
        'pickup_unavailable', 'outside_service_area', 'too_late', 'needs_detail', 'other'
      )
    )
  );

grant select (decline_reason), update (decline_reason)
  on public.delivery_requests to authenticated;
