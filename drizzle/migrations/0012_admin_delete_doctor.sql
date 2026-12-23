-- Admin-only doctor deletion (reaffirms 0000's "admin del doctors").
-- Deleting a doctors row cascades to doctor_schedules and sets
-- patients.doctor_id / appointments.doctor_id to null (FKs in 0000), so
-- patient records and appointment history are kept unassigned. The server
-- function deleteDoctor first cancels upcoming appointments with a reason,
-- and deletes the auth account only for doctor-only users. Safe to re-run;
-- no schema change is required for the feature to work.

drop policy if exists "admin del doctors" on public.doctors;
create policy "admin del doctors" on public.doctors
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
