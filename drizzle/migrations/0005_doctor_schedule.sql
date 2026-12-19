-- Hayah doctor schedule management. Idempotent: safe to run more than once.
-- Run in the Supabase SQL editor AFTER 0000-0004.
--
-- Before: doctor_schedules write policies were admin-only, so a newly
-- created doctor (empty schedule, not bookable) had no way to add his own
-- clinic days.
-- After: a doctor may insert/update/delete only his own schedule rows
-- (doctor_id = my_doctor_id() from 0003), an admin may manage any
-- doctor's schedule, and any authenticated user may read schedules
-- (patient booking derives slots from them).

grant select, insert, update, delete on public.doctor_schedules to authenticated;
grant all on public.doctor_schedules to service_role;

drop policy if exists "read schedules" on public.doctor_schedules;
drop policy if exists "admin ins schedules" on public.doctor_schedules;
drop policy if exists "admin upd schedules" on public.doctor_schedules;
drop policy if exists "admin del schedules" on public.doctor_schedules;
drop policy if exists "ins schedules" on public.doctor_schedules;
drop policy if exists "upd schedules" on public.doctor_schedules;
drop policy if exists "del schedules" on public.doctor_schedules;

create policy "read schedules" on public.doctor_schedules
  for select to authenticated using (true);

create policy "ins schedules" on public.doctor_schedules
  for insert to authenticated
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or doctor_id = public.my_doctor_id()
  );

create policy "upd schedules" on public.doctor_schedules
  for update to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or doctor_id = public.my_doctor_id()
  )
  with check (
    (select public.has_role((select auth.uid()), 'admin'))
    or doctor_id = public.my_doctor_id()
  );

create policy "del schedules" on public.doctor_schedules
  for delete to authenticated
  using (
    (select public.has_role((select auth.uid()), 'admin'))
    or doctor_id = public.my_doctor_id()
  );

-- Clinic end must be after start ("HH:MM" text compares lexicographically).
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'doctor_schedules_time_order'
      and conrelid = 'public.doctor_schedules'::regclass
  ) then
    alter table public.doctor_schedules
      add constraint doctor_schedules_time_order check (end_time > start_time);
  end if;
end $$;
