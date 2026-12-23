-- Medical insurance: companies + discount % (default per company, optional
-- override per service), patient insurance plan, and automatic discounted
-- bills. Booking a service creates an unpaid bill with the insurance
-- discount applied (original / discount / final snapshotted on the bill);
-- cancelling the appointment removes its unpaid bill. Safe to re-run.

create table if not exists public.insurance_companies (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null unique,
  name_en text not null default '',
  default_discount_percent numeric not null default 0
    check (default_discount_percent >= 0 and default_discount_percent <= 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.insurance_service_discounts (
  company_id uuid not null references public.insurance_companies(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  discount_percent numeric not null
    check (discount_percent >= 0 and discount_percent <= 100),
  primary key (company_id, service_id)
);

create table if not exists public.patient_insurance (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null unique references public.patients(id) on delete cascade,
  company_id uuid not null references public.insurance_companies(id) on delete cascade,
  plan_name text not null default '',
  member_number text not null default '',
  valid_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bill snapshot columns: price stays the FINAL payable amount so existing
-- totals keep working; original/discount are kept for display/audit.
alter table public.bills add column if not exists service_id uuid references public.services(id) on delete set null;
alter table public.bills add column if not exists appointment_id uuid unique references public.appointments(id) on delete cascade;
alter table public.bills add column if not exists original_price numeric;
alter table public.bills add column if not exists discount_percent numeric not null default 0;
alter table public.bills add column if not exists discount_amount numeric not null default 0;
alter table public.bills add column if not exists insurance_company_id uuid references public.insurance_companies(id) on delete set null;
alter table public.bills add column if not exists insurance_name text;
update public.bills set original_price = price where original_price is null;

alter table public.insurance_companies enable row level security;
alter table public.insurance_service_discounts enable row level security;
alter table public.patient_insurance enable row level security;
grant select, insert, update, delete on public.insurance_companies,
  public.insurance_service_discounts, public.patient_insurance to authenticated;
grant all on public.insurance_companies, public.insurance_service_discounts,
  public.patient_insurance to service_role;

-- Companies/discounts: signed-in users read (inactive companies admin-only);
-- only an admin manages them.
drop policy if exists "read insurance companies" on public.insurance_companies;
create policy "read insurance companies" on public.insurance_companies
  for select to authenticated
  using (active or (select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin ins insurance companies" on public.insurance_companies;
create policy "admin ins insurance companies" on public.insurance_companies
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin upd insurance companies" on public.insurance_companies;
create policy "admin upd insurance companies" on public.insurance_companies
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin del insurance companies" on public.insurance_companies;
create policy "admin del insurance companies" on public.insurance_companies
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

drop policy if exists "read insurance discounts" on public.insurance_service_discounts;
create policy "read insurance discounts" on public.insurance_service_discounts
  for select to authenticated using (true);
drop policy if exists "admin ins insurance discounts" on public.insurance_service_discounts;
create policy "admin ins insurance discounts" on public.insurance_service_discounts
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin upd insurance discounts" on public.insurance_service_discounts;
create policy "admin upd insurance discounts" on public.insurance_service_discounts
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
drop policy if exists "admin del insurance discounts" on public.insurance_service_discounts;
create policy "admin del insurance discounts" on public.insurance_service_discounts
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Patient insurance: the patient manages her own plan; staff can read it.
drop policy if exists "read patient insurance" on public.patient_insurance;
create policy "read patient insurance" on public.patient_insurance
  for select to authenticated
  using ((select public.is_staff((select auth.uid())))
    or patient_id in (select id from public.patients where user_id = (select auth.uid())));
drop policy if exists "ins own patient insurance" on public.patient_insurance;
create policy "ins own patient insurance" on public.patient_insurance
  for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin'))
    or patient_id in (select id from public.patients where user_id = (select auth.uid())));
drop policy if exists "upd own patient insurance" on public.patient_insurance;
create policy "upd own patient insurance" on public.patient_insurance
  for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))
    or patient_id in (select id from public.patients where user_id = (select auth.uid())))
  with check ((select public.has_role((select auth.uid()), 'admin'))
    or patient_id in (select id from public.patients where user_id = (select auth.uid())));
drop policy if exists "del own patient insurance" on public.patient_insurance;
create policy "del own patient insurance" on public.patient_insurance
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))
    or patient_id in (select id from public.patients where user_id = (select auth.uid())));

-- Automatic discounted bill when a service appointment is booked.
create or replace function public.create_insurance_bill()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  svc record;
  ins record;
  pct numeric := 0;
  disc numeric := 0;
begin
  select id, name, price into svc from public.services where name = new.type limit 1;
  if not found then return new; end if; -- department visit: no bill
  select c.id as company_id, c.name_ar, c.default_discount_percent
    into ins
    from public.patient_insurance pi
    join public.insurance_companies c on c.id = pi.company_id
   where pi.patient_id = new.patient_id and c.active
     and (pi.valid_until is null or pi.valid_until >= current_date)
   limit 1;
  if found then
    select coalesce(
      (select discount_percent from public.insurance_service_discounts
        where company_id = ins.company_id and service_id = svc.id),
      ins.default_discount_percent) into pct;
  end if;
  disc := round(svc.price * pct / 100, 2);
  insert into public.bills(patient_id, service, service_id, appointment_id,
    original_price, discount_percent, discount_amount, price,
    insurance_company_id, insurance_name, paid)
  values (new.patient_id, svc.name, svc.id, new.id,
    svc.price, pct, disc, svc.price - disc,
    case when pct > 0 then ins.company_id else null end,
    case when pct > 0 then ins.name_ar else null end, false)
  on conflict (appointment_id) do nothing;
  return new;
end $$;
drop trigger if exists appointments_insurance_bill on public.appointments;
create trigger appointments_insurance_bill after insert on public.appointments
  for each row execute function public.create_insurance_bill();

-- Cancelling an appointment removes its still-unpaid bill.
create or replace function public.remove_bill_on_cancel()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status is distinct from 'cancelled' then
    delete from public.bills where appointment_id = new.id and paid = false;
  end if;
  return new;
end $$;
drop trigger if exists appointments_cancel_bill on public.appointments;
create trigger appointments_cancel_bill after update of status on public.appointments
  for each row execute function public.remove_bill_on_cancel();

-- Sample contracted companies (admin can edit/delete in the dashboard).
insert into public.insurance_companies(name_ar, name_en, default_discount_percent) values
  ('أكسا', 'AXA', 20),
  ('أليانز', 'Allianz', 15),
  ('ميدنت', 'MedNet', 10),
  ('نكست كير', 'NextCare', 25)
on conflict (name_ar) do nothing;
