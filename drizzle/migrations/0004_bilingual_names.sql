-- Bilingual display names: English name alongside the stored Arabic name.
-- Idempotent: safe to re-run. Run in the Supabase SQL editor after 0003.

alter table public.profiles add column if not exists full_name_en text;
alter table public.doctors add column if not exists name_en text;
alter table public.nurses add column if not exists name_en text;
alter table public.patients add column if not exists name_en text;

-- Seed English names for the known seeded / test people (matched by the
-- stored Arabic name, so this also fixes rows created before this column).
update public.doctors set name_en = case name
  when 'د. منى عبد الرحمن' then 'Dr. Mona Abdel Rahman'
  when 'د. أحمد السيد' then 'Dr. Ahmed El-Sayed'
  when 'د. سارة فؤاد' then 'Dr. Sara Fouad'
  else name_en end
where name in ('د. منى عبد الرحمن', 'د. أحمد السيد', 'د. سارة فؤاد');

update public.nurses set name_en = case name
  when 'هالة محمود' then 'Hala Mahmoud'
  when 'إيمان سعيد' then 'Eman Said'
  when 'نورا خالد' then 'Nora Khaled'
  else name_en end
where name in ('هالة محمود', 'إيمان سعيد', 'نورا خالد');

update public.patients set name_en = case name
  when 'ياسمين حسن' then 'Yasmine Hassan'
  when 'رحاب علي' then 'Rehab Ali'
  when 'دعاء إبراهيم' then 'Doaa Ibrahim'
  when 'مريضة اختبار 1' then 'Test Patient 1'
  when 'مريضة اختبار 2' then 'Test Patient 2'
  when 'مريضة اختبار 3' then 'Test Patient 3'
  else name_en end
where name in ('ياسمين حسن', 'رحاب علي', 'دعاء إبراهيم',
               'مريضة اختبار 1', 'مريضة اختبار 2', 'مريضة اختبار 3');

update public.profiles set full_name_en = case full_name
  when 'د. منى عبد الرحمن' then 'Dr. Mona Abdel Rahman'
  when 'د. أحمد السيد' then 'Dr. Ahmed El-Sayed'
  when 'د. سارة فؤاد' then 'Dr. Sara Fouad'
  when 'هالة محمود' then 'Hala Mahmoud'
  when 'إيمان سعيد' then 'Eman Said'
  when 'نورا خالد' then 'Nora Khaled'
  when 'ياسمين حسن' then 'Yasmine Hassan'
  when 'رحاب علي' then 'Rehab Ali'
  when 'دعاء إبراهيم' then 'Doaa Ibrahim'
  when 'أدمن 1' then 'Admin 1'
  when 'أدمن 2' then 'Admin 2'
  when 'أدمن 3' then 'Admin 3'
  when 'مريضة اختبار 1' then 'Test Patient 1'
  when 'مريضة اختبار 2' then 'Test Patient 2'
  when 'مريضة اختبار 3' then 'Test Patient 3'
  else full_name_en end
where full_name_en is null;

-- New sign-ups: carry the optional English name from auth metadata into
-- the profile and the patient file. (Same body as 0000 plus name_en;
-- first user is admin, everyone else is a patient.)
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare
  n text := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1));
  n_en text := nullif(trim(coalesce(new.raw_user_meta_data->>'full_name_en','')), '');
begin
  insert into public.profiles(id, full_name, full_name_en, phone)
    values (new.id, n, n_en, new.raw_user_meta_data->>'phone');
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin');
  else
    insert into public.user_roles(user_id, role) values (new.id, 'patient');
    insert into public.patients(user_id, name, name_en, phone)
      values (new.id, n, n_en, new.raw_user_meta_data->>'phone');
  end if;
  return new;
end $$;

-- Admin role changes: copy the profile English name into the linked
-- doctor/nurse/patient record when it is created.
create or replace function public.set_user_role(_user_id uuid, _role app_role) returns void language plpgsql security definer set search_path = public as $$
declare n text; n_en text;
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'not allowed'; end if;
  select full_name, full_name_en into n, n_en from public.profiles where id = _user_id;
  delete from public.user_roles where user_id = _user_id;
  insert into public.user_roles(user_id, role) values (_user_id, _role);
  if _role = 'doctor' and not exists (select 1 from public.doctors where user_id = _user_id) then
    insert into public.doctors(user_id, name, name_en) values (_user_id, coalesce(n,''), n_en);
  end if;
  if _role = 'nurse' and not exists (select 1 from public.nurses where user_id = _user_id) then
    insert into public.nurses(user_id, name, name_en) values (_user_id, coalesce(n,''), n_en);
  end if;
  if _role = 'patient' and not exists (select 1 from public.patients where user_id = _user_id) then
    insert into public.patients(user_id, name, name_en) values (_user_id, coalesce(n,''), n_en);
  end if;
end $$;
revoke execute on function public.set_user_role(uuid, app_role) from public, anon;
grant execute on function public.set_user_role(uuid, app_role) to authenticated;
