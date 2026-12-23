-- Admin-editable service prices + availability.
-- The services table already exists (0000) with admin-only write RLS;
-- this adds the available flag + display order, a non-negative price
-- check, public read (homepage prices), and a public_services() RPC.
-- Only an admin can change a price or toggle availability; everyone
-- (including logged-out visitors) can read name/price/available.
-- Safe to re-run.

alter table public.services
  add column if not exists available boolean not null default true;
alter table public.services
  add column if not exists sort_order integer not null default 0;

-- Keep the seeded display order (homepage shows the first services).
update public.services set sort_order = case name
  when 'كشف عادي' then 1
  when 'كشف استشاري' then 2
  when 'سونار 2D' then 3
  when 'سونار 4D' then 4
  when 'ولادة طبيعية' then 5
  when 'ولادة قيصرية' then 6
  when 'منظار رحمي' then 7
  when 'تحاليل متابعة حمل' then 8
  when 'إقامة يوم بالقسم' then 9
  when 'حضانة يوم' then 10
  else sort_order end
where sort_order = 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'services_price_nonnegative'
      and conrelid = 'public.services'::regclass
  ) then
    alter table public.services
      add constraint services_price_nonnegative check (price >= 0);
  end if;
end $$;

alter table public.services enable row level security;
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;

-- Public read: prices/availability are shown on the homepage.
drop policy if exists "read services" on public.services;
create policy "read services" on public.services
  for select to anon, authenticated using (true);

-- Write: admin only (price edits + availability toggle).
drop policy if exists "admin ins services" on public.services;
create policy "admin ins services" on public.services
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin upd services" on public.services;
create policy "admin upd services" on public.services
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin del services" on public.services;
create policy "admin del services" on public.services
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Homepage RPC (name/price/available only, in display order).
create or replace function public.public_services()
returns table (id uuid, name text, price numeric, available boolean, sort_order integer)
language sql
security definer
set search_path = public
stable
as $$
  select s.id, s.name, s.price, s.available, s.sort_order
  from public.services s
  order by s.sort_order asc, s.price asc;
$$;

revoke all on function public.public_services() from public;
grant execute on function public.public_services() to anon, authenticated;
