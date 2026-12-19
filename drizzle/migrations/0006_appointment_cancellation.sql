-- Hayah appointment cancellation. Idempotent: safe to run more than once.
-- Run in the Supabase SQL editor AFTER 0000-0005.
--
-- A doctor with an emergency/circumstance (or the patient, or admin) can
-- cancel an upcoming appointment with a reason. The row is kept with
-- status='cancelled' so the patient sees it in-app with the reason, and
-- the time slot is freed for rebooking.

alter table public.appointments
  add column if not exists status text not null default 'scheduled',
  add column if not exists cancel_reason text,
  add column if not exists cancelled_by text,
  add column if not exists cancelled_at timestamptz;

do $$ begin
  alter table public.appointments
    add constraint appointments_status_check
    check (status in ('scheduled', 'cancelled', 'completed'));
exception when duplicate_object then null;
end $$;

do $$ begin
  alter table public.appointments
    add constraint appointments_cancelled_by_check
    check (cancelled_by is null or cancelled_by in ('doctor', 'patient', 'admin', 'nurse'));
exception when duplicate_object then null;
end $$;

-- Free cancelled slots: the double-booking guard only applies to live rows.
drop index if exists public.appointments_doctor_starts_at_key;
create unique index if not exists appointments_doctor_starts_at_live_key
  on public.appointments (doctor_id, starts_at)
  where status <> 'cancelled';

-- Busy slots exclude cancelled appointments.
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
    and a.status <> 'cancelled'
    and a.starts_at >= _from
    and a.starts_at < _to
  order by a.starts_at
$$;

revoke execute on function public.get_doctor_busy_slots(uuid, timestamptz, timestamptz)
  from public, anon;
grant execute on function public.get_doctor_busy_slots(uuid, timestamptz, timestamptz)
  to authenticated;

-- Update scope: admin/nurse full, doctor own appointments, patient own.
drop policy if exists "upd appts" on public.appointments;
create policy "upd appts" on public.appointments for update to authenticated
using (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
)
with check (
  (select public.has_role((select auth.uid()),'admin'))
  or (select public.has_role((select auth.uid()),'nurse'))
  or doctor_id = public.my_doctor_id()
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);

-- Guard: non-admin/nurse updates may only cancel (never move/reassign an
-- appointment or resurrect a cancelled one).
create or replace function public.guard_appointment_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select public.has_role((select auth.uid()),'admin'))
     or (select public.has_role((select auth.uid()),'nurse'))
     or (select auth.uid()) is null then
    return new;
  end if;
  if new.patient_id is distinct from old.patient_id
     or new.doctor_id is distinct from old.doctor_id
     or new.starts_at is distinct from old.starts_at
     or new.type is distinct from old.type then
    raise exception 'only cancellation is allowed';
  end if;
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'cancelled appointments cannot be restored';
  end if;
  return new;
end $$;

drop trigger if exists guard_appointment_update on public.appointments;
create trigger guard_appointment_update
  before update on public.appointments
  for each row execute function public.guard_appointment_update();
