-- Hayah extras: contact messages + patient scan/document uploads.
-- Run in the Supabase SQL editor AFTER 0000_obgyn_department.sql.

-- ---------- Contact messages ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text check (email is null or char_length(email) <= 200),
  phone text check (phone is null or char_length(phone) <= 40),
  message text not null check (char_length(message) between 5 and 2000),
  handled boolean not null default false,
  created_at timestamptz not null default now(),
  check (email is not null or phone is not null)
);
alter table public.contact_messages enable row level security;

-- Anyone (including visitors who are not signed in) can send a message; only admins can read or manage them.
create policy "anyone sends contact" on public.contact_messages for insert to anon, authenticated with check (true);
create policy "admin reads contact" on public.contact_messages for select to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin updates contact" on public.contact_messages for update to authenticated using ((select public.has_role((select auth.uid()),'admin')));
create policy "admin deletes contact" on public.contact_messages for delete to authenticated using ((select public.has_role((select auth.uid()),'admin')));

-- ---------- Patient files (scans, lab tests, reports) ----------
create table if not exists public.patient_files (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  uploaded_by uuid not null default auth.uid(),
  file_name text not null,
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint,
  category text not null default 'scan' check (category in ('scan','lab','report')),
  created_at timestamptz not null default now()
);
create index if not exists patient_files_patient_idx on public.patient_files(patient_id);
alter table public.patient_files enable row level security;

-- Staff see every patient's files; a patient only sees (and adds) her own.
create policy "read patient files" on public.patient_files for select to authenticated using (
  (select public.is_staff((select auth.uid())))
  or patient_id in (select id from public.patients where user_id = (select auth.uid()))
);
create policy "add patient files" on public.patient_files for insert to authenticated with check (
  uploaded_by = (select auth.uid()) and (
    (select public.is_staff((select auth.uid())))
    or patient_id in (select id from public.patients where user_id = (select auth.uid()))
  )
);
create policy "staff delete patient files" on public.patient_files for delete to authenticated using ((select public.is_staff((select auth.uid()))));

-- Private storage bucket. Object path convention: <patient_id>/<random>.<ext>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('patient-scans', 'patient-scans', false, 10485760, array['image/png','image/jpeg','image/webp','application/pdf'])
on conflict (id) do nothing;

create policy "read scan objects" on storage.objects for select to authenticated using (
  bucket_id = 'patient-scans' and (
    (select public.is_staff((select auth.uid())))
    or (storage.foldername(name))[1] in (select id::text from public.patients where user_id = (select auth.uid()))
  )
);
create policy "upload scan objects" on storage.objects for insert to authenticated with check (
  bucket_id = 'patient-scans' and (
    (select public.is_staff((select auth.uid())))
    or (storage.foldername(name))[1] in (select id::text from public.patients where user_id = (select auth.uid()))
  )
);
create policy "staff delete scan objects" on storage.objects for delete to authenticated using (
  bucket_id = 'patient-scans' and (select public.is_staff((select auth.uid())))
);
