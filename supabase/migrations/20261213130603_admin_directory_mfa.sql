alter policy admin_org_read on public.organizations
using (
  exists (select 1 from public.platform_admins)
  and (select auth.jwt() ->> 'aal') = 'aal2'
);
