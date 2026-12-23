-- Admin-only patient deletion (reaffirms 0000's "admin del patients").
-- Deleting a patients row cascades to appointments, bills, nurse_tasks
-- and patient_files (FK on delete cascade in 0000/0001). The server
-- function deletePatient also removes storage objects and, for
-- patient-only users, the auth account. Safe to re-run; no schema change
-- is required for the feature to work.

drop policy if exists "admin del patients" on public.patients;
create policy "admin del patients" on public.patients
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
