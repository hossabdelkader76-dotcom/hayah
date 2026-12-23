-- Public doctor list for the homepage (stats count + doctors section).
-- The doctors table itself stays authenticated-only (it holds phone
-- numbers); this function exposes only name/specialty, so the homepage
-- count updates automatically when an admin creates a doctor account.
-- Safe to re-run.

create or replace function public.public_doctors()
returns table (id uuid, name text, name_en text, specialty text, specialty_en text)
language sql
security definer
set search_path = public
stable
as $$
  select d.id, d.name, d.name_en, d.specialty, d.specialty_en
  from public.doctors d
  order by d.created_at asc;
$$;

revoke all on function public.public_doctors() from public;
grant execute on function public.public_doctors() to anon, authenticated;
