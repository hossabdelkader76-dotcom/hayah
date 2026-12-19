-- Hayah booking fix + missing grants. Idempotent: safe to run more than once.
-- Run in the Supabase SQL editor AFTER 0000 and 0001.
-- Root cause of "تعذر تحميل البيانات" when picking a doctor: BookingSection
-- calls the get_doctor_busy_slots RPC, which only existed in docs/BOOKING_DB.sql
-- and was never applied to this Supabase project.

-- 1) A patient may create and update only her own patient record.
drop policy if exists "patient ins own record" on public.patients;
create policy "patient ins own record" on public.patients
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "patient upd own record" on public.patients;
create policy "patient upd own record" on public.patients
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- 2) A patient may book an appointment only for her own patient record.
drop policy if exists "patient ins own appts" on public.appointments;
create policy "patient ins own appts" on public.appointments
  for insert to authenticated
  with check (
    patient_id in (
      select id from public.patients where user_id = (select auth.uid())
    )
  );

-- 3) Availability without leaking other patients: busy start times only.
create or replace function public.get_doctor_busy_slots(
  _doctor_id uuid,
  _from timestamptz,
  _to timestamptz
)
returns table (starts_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select a.starts_at
  from public.appointments a
  where a.doctor_id = _doctor_id
    and a.starts_at >= _from
    and a.starts_at < _to
  order by a.starts_at
$$;

revoke execute on function public.get_doctor_busy_slots(uuid, timestamptz, timestamptz)
  from public, anon;
grant execute on function public.get_doctor_busy_slots(uuid, timestamptz, timestamptz)
  to authenticated;

-- 4) Prevent double-booking the same doctor at the same start time.
create unique index if not exists appointments_doctor_starts_at_key
  on public.appointments (doctor_id, starts_at);

-- 5) Grants missing from 0001 (new tables are not auto-exposed):
-- contact form (anon insert) + admin inbox, patient files.
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;

grant select, insert, delete on public.patient_files to authenticated;
grant all on public.patient_files to service_role;
