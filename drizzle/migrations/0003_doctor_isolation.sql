-- Hayah doctor isolation. Idempotent: safe to run more than once.
-- Run in the Supabase SQL editor AFTER 0000, 0001 and 0002.
--
-- Before: is_staff() (admin+doctor+nurse) could read/update ALL patients,
-- appointments, bills, nurse tasks and patient files, so any doctor could
-- access every other doctor's patients and data.
-- After: a doctor only sees own appointments, own patients (assigned via
-- patients.doctor_id or having an appointment with him), and those
-- patients' bills/files. Admin keeps full access, nurses keep ward/task
-- access, patients keep own-only access.

-- ---------- Helpers ----------
create or replace function public.my_doctor_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.doctors where user_id = (select auth.uid()) limit 1
$$;

create or replace function public.doctor_owns_patient(_patient_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.patients p
    where p.id = _patient_id
      and (
        p.doctor_id = public.my_doctor_id()
        or exists (
          select 1 from public.appointments a
          where a.patient_id = p.id and a.doctor_id = public.my_doctor_id()
        )
      )
  )
$$;

-- Text variant for storage paths (<patient_id>/<file>), cast-safe.
create or replace function public.doctor_owns_patient_text(_patient_id text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.patients p
    where p.id::text = _patient_id
      and public.doctor_owns_patient(p.id)
  )
$$;

revoke execute on function public.my_doctor_id() from public, anon;
revoke execute on function public.doctor_owns_patient(uuid) from public, anon;
revoke execute on function public.doctor_owns_patient_text(text) from public, anon;
grant execute on function public.my_doctor_id() to authenticated, service_role;
grant execute on function public.doctor_owns_patient(uuid) to authenticated, service_role;
grant execute on function public.doctor_owns_patient_text(text) to authenticated, service_role;

-- ---------- Patients ----------
drop policy if exists "read patients" on public.patients;
drop policy if exists "staff ins patients" on public.patients;
drop policy if exists "staff upd patients" on public.patients;
drop policy if exists "patient ins own record" on public.patients;
drop policy if exists "patient upd own record" on public.patients;
drop policy if exists "patient upd own" on public.patients;

create policy "read patients" on public.patients for select to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or user_id = (select auth.uid())
  or public.doctor_owns_patient(id)
);
create policy "ins patients" on public.patients for insert to authenticated with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or user_id = (select auth.uid())
);
create policy "upd patients" on public.patients for update to authenticated
using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or user_id = (select auth.uid())
  or public.doctor_owns_patient(id)
)
with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or user_id = (select auth.uid())
  or public.doctor_owns_patient(id)
);
-- "admin del patients" from 0000 stays as-is.

-- ---------- Appointments ----------
drop policy if exists "read appts" on public.appointments;
drop policy if exists "staff ins appts" on public.appointments;
drop policy if exists "staff upd appts" on public.appointments;
drop policy if exists "staff del appts" on public.appointments;
drop policy if exists "patient ins own appts" on public.appointments;
drop policy if exists "patient ins appts" on public.appointments;

create policy "read appts" on public.appointments for select to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);
create policy "ins appts" on public.appointments for insert to authenticated with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);
create policy "upd appts" on public.appointments for update to authenticated
using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
)
with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
);
create policy "del appts" on public.appointments for delete to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
);

-- ---------- Bills ----------
drop policy if exists "read bills" on public.bills;
drop policy if exists "staff ins bills" on public.bills;
drop policy if exists "staff upd bills" on public.bills;
drop policy if exists "patient ins bills" on public.bills;

create policy "read bills" on public.bills for select to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or public.doctor_owns_patient(patient_id)
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);
create policy "ins bills" on public.bills for insert to authenticated with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or public.doctor_owns_patient(patient_id)
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);
create policy "upd bills" on public.bills for update to authenticated
using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or public.doctor_owns_patient(patient_id)
)
with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or public.doctor_owns_patient(patient_id)
);
-- "admin del bills" from 0000 stays as-is.

-- ---------- Nurse tasks: admin + nurses only (doctors scoped out) ----------
drop policy if exists "staff read tasks" on public.nurse_tasks;
drop policy if exists "staff ins tasks" on public.nurse_tasks;
drop policy if exists "staff upd tasks" on public.nurse_tasks;
drop policy if exists "staff del tasks" on public.nurse_tasks;

create policy "read tasks" on public.nurse_tasks for select to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
);
create policy "ins tasks" on public.nurse_tasks for insert to authenticated with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
);
create policy "upd tasks" on public.nurse_tasks for update to authenticated
using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
)
with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
);
create policy "del tasks" on public.nurse_tasks for delete to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
);

-- ---------- Profiles: own, admin, nurses, or doctor's own patients ----------
drop policy if exists "read profiles" on public.profiles;
create policy "read profiles" on public.profiles for select to authenticated using (
  id = (select auth.uid())
  or (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or exists (
    select 1 from public.patients p
    where p.user_id = profiles.id and public.doctor_owns_patient(p.id)
  )
);

-- ---------- Patient files ----------
drop policy if exists "read patient files" on public.patient_files;
drop policy if exists "add patient files" on public.patient_files;
drop policy if exists "staff delete patient files" on public.patient_files;

create policy "read patient files" on public.patient_files for select to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or public.doctor_owns_patient(patient_id)
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);
create policy "add patient files" on public.patient_files for insert to authenticated with check (
  uploaded_by = (select auth.uid()) and (
    (select public.has_role((select auth.uid()),'admin'))
    or (select public.has_role((select auth.uid()),'nurse'))
    or public.doctor_owns_patient(patient_id)
    or patient_id in (select id from public.patients where user_id = (select auth.uid()))
  )
);
create policy "delete patient files" on public.patient_files for delete to authenticated using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or public.doctor_owns_patient(patient_id)
);

-- ---------- Storage objects (patient-scans bucket) ----------
drop policy if exists "read scan objects" on storage.objects;
drop policy if exists "upload scan objects" on storage.objects;
drop policy if exists "staff delete scan objects" on storage.objects;

create policy "read scan objects" on storage.objects for select to authenticated using (
  bucket_id = 'patient-scans' and (
    (select public.has_role((select auth.uid()),'admin'))
    or (select public.has_role((select auth.uid()),'nurse'))
    or public.doctor_owns_patient_text((storage.foldername(name))[1])
    or (storage.foldername(name))[1] in (select id::text from public.patients where user_id = (select auth.uid()))
  )
);
create policy "upload scan objects" on storage.objects for insert to authenticated with check (
  bucket_id = 'patient-scans' and (
    (select public.has_role((select auth.uid()),'admin'))
    or (select public.has_role((select auth.uid()),'nurse'))
    or public.doctor_owns_patient_text((storage.foldername(name))[1])
    or (storage.foldername(name))[1] in (select id::text from public.patients where user_id = (select auth.uid()))
  )
);
create policy "delete scan objects" on storage.objects for delete to authenticated using (
  bucket_id = 'patient-scans' and (
    (select public.has_role((select auth.uid()),'admin'))
    or (select public.has_role((select auth.uid()),'nurse'))
    or public.doctor_owns_patient_text((storage.foldername(name))[1])
  )
);
