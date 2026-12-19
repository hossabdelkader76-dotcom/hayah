-- Hayah doctor specialty editing. Idempotent: safe to run more than once.
-- Run in the Supabase SQL editor AFTER 0000-0006.
--
-- Admin sets a doctor's specialty when creating the account, and the
-- doctor can later edit his own specialty from his dashboard.
-- specialty_en is optional: English mode prefers it, then the known
-- controlled-vocabulary translation, then the stored free text as entered.

alter table public.doctors add column if not exists specialty_en text;

-- A doctor may update his own doctors row (admin keeps full update via the
-- existing "admin upd doctors" policy from 0000).
drop policy if exists "doctor upd own record" on public.doctors;
create policy "doctor upd own record" on public.doctors for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- RLS is row-level, so a guard trigger limits non-admin updates to the
-- specialty columns only: a doctor cannot change his name, stats, phone,
-- or user link through the API. Service role (auth.uid() is null) and
-- admins are unrestricted.
create or replace function public.guard_doctor_self_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select auth.uid()) is null
     or (select public.has_role((select auth.uid()), 'admin')) then
    return new;
  end if;
  if new.id is distinct from old.id
     or new.user_id is distinct from old.user_id
     or new.name is distinct from old.name
     or new.name_en is distinct from old.name_en
     or new.phone is distinct from old.phone
     or new.years is distinct from old.years
     or new.cases is distinct from old.cases
     or new.deliveries is distinct from old.deliveries
     or new.surgeries is distinct from old.surgeries
     or new.created_at is distinct from old.created_at then
    raise exception 'doctors may only update their specialty';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_doctor_self_update on public.doctors;
create trigger guard_doctor_self_update
  before update on public.doctors
  for each row execute function public.guard_doctor_self_update();
