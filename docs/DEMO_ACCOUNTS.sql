-- Hayah demo accounts (one per role). Run in the Supabase SQL editor AFTER both migrations.
-- Safe to run more than once. Password for all four: Hayah@2026
--
--   admin@hayah.demo    -> admin dashboard
--   doctor@hayah.demo   -> doctor dashboard (linked to the seeded doctor with patients)
--   nurse@hayah.demo    -> nurse dashboard
--   patient@hayah.demo  -> patient dashboard (linked to a seeded patient with bills and appointments)
--
-- Demo accounts have known passwords. Remove them before using Hayah with real patients:
--   delete from auth.users where email like '%@hayah.demo';

do $$
declare
  r record;
  uid uuid;
  v_doctor uuid := '00000000-0000-0000-0000-0000000000d1';
  v_patient uuid := '00000000-0000-0000-0000-0000000000a1';
  free_nurse uuid;
begin
  for r in
    select * from (values
      ('admin@hayah.demo',   'admin',   'أدمن تجريبي'),
      ('doctor@hayah.demo',  'doctor',  'د. منى عبد الرحمن'),
      ('nurse@hayah.demo',   'nurse',   'ممرضة تجريبية'),
      ('patient@hayah.demo', 'patient', 'مريضة تجريبية')
    ) as t(email, kind, full_name)
  loop
    select id into uid from auth.users where email = r.email;

    if uid is null then
      uid := gen_random_uuid();
      -- The on_auth_user_created trigger will add a profile + a default role; we fix the role below.
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, recovery_token, email_change_token_new, email_change,
        email_change_token_current, phone_change, phone_change_token, reauthentication_token
      ) values (
        '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', r.email,
        crypt('Hayah@2026', gen_salt('bf')), now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', r.full_name), now(), now(),
        '', '', '', '', '', '', '', ''
      );
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (
        gen_random_uuid(), uid, uid::text,
        jsonb_build_object('sub', uid::text, 'email', r.email, 'email_verified', true),
        'email', now(), now(), now()
      );
    end if;

    -- profile and role
    insert into public.profiles (id, full_name) values (uid, r.full_name)
      on conflict (id) do update set full_name = excluded.full_name;
    delete from public.user_roles where user_id = uid;
    insert into public.user_roles (user_id, role) values (uid, r.kind::app_role);

    -- link the account to a record that already has data
    if r.kind <> 'patient' then
      delete from public.patients where user_id = uid;
    end if;

    if r.kind = 'doctor' then
      update public.doctors set user_id = null where user_id = uid;
      update public.doctors set user_id = uid where id = v_doctor;
      if not exists (select 1 from public.doctors where user_id = uid) then
        insert into public.doctors (user_id, name) values (uid, r.full_name);
      end if;
    elsif r.kind = 'nurse' then
      if not exists (select 1 from public.nurses where user_id = uid) then
        select id into free_nurse from public.nurses where user_id is null order by created_at limit 1;
        if free_nurse is not null then
          update public.nurses set user_id = uid where id = free_nurse;
        else
          insert into public.nurses (user_id, name) values (uid, r.full_name);
        end if;
      end if;
    elsif r.kind = 'patient' then
      if not exists (select 1 from public.patients where user_id = uid and doctor_id is not null) then
        delete from public.patients where user_id = uid;
        update public.patients set user_id = null where user_id = uid;
        update public.patients set user_id = uid where id = v_patient;
        if not exists (select 1 from public.patients where user_id = uid) then
          insert into public.patients (user_id, name) values (uid, r.full_name);
        end if;
      end if;
    end if;
  end loop;
end $$;

select u.email, ur.role
from auth.users u join public.user_roles ur on ur.user_id = u.id
where u.email like '%@hayah.demo'
order by u.email;
