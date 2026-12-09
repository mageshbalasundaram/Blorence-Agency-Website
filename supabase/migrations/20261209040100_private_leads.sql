begin;

alter table public.contact_enquiries enable row level security;

alter table public.contact_enquiries
  add column if not exists lead_status text not null default 'new';

alter table public.contact_enquiries
  add constraint contact_enquiries_lead_status_check
  check (lead_status in ('new', 'contacted', 'qualified', 'closed'));

-- Keep the form's existing INSERT grants and policies unchanged.
-- A restrictive policy gates SELECT even if another permissive policy exists.
create policy "Blorence private enquiries gate"
  on public.contact_enquiries as restrictive for select to public
  using (coalesce((select auth.jwt() -> 'app_metadata' -> 'blorence_leads_admin'), 'false'::jsonb) = 'true'::jsonb);

create policy "Blorence lead admins can read"
  on public.contact_enquiries for select to authenticated
  using (coalesce((select auth.jwt() -> 'app_metadata' -> 'blorence_leads_admin'), 'false'::jsonb) = 'true'::jsonb);

revoke select on public.contact_enquiries from anon;
grant select on public.contact_enquiries to authenticated;

create function public.set_contact_enquiry_status(p_lead_id text, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce((select auth.jwt() -> 'app_metadata' -> 'blorence_leads_admin'), 'false'::jsonb) <> 'true'::jsonb then
    raise insufficient_privilege using message = 'Admin access required';
  end if;
  if p_status is null or p_status not in ('new', 'contacted', 'qualified', 'closed') then
    raise invalid_parameter_value using message = 'Invalid status';
  end if;
  update public.contact_enquiries set lead_status = p_status where id::text = p_lead_id;
  if not found then
    raise no_data_found using message = 'Lead not found';
  end if;
end;
$$;

revoke all on function public.set_contact_enquiry_status(text, text) from public, anon;
grant execute on function public.set_contact_enquiry_status(text, text) to authenticated;

commit;
