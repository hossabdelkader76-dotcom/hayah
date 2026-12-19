# Hayah (حياة) — Obstetrics & Gynecology Department Website

A bilingual (Arabic RTL / English) website for an Obstetrics & Gynecology
department. The public site is patient-facing: services, prices, awareness
library, contact page, patient sign-up and booking. Doctors, nurses and the
admin sign in to their own dashboards (their accounts are created by the
admin — staff never sign up themselves).

## Features
- Patient-facing home page: care areas, how booking works, services & prices
- Separate pages: `/signup` (patients only), `/login` (everyone), `/contact`
- One-time guided tour after a new patient account is created (never on
  normal sign-in), pointing at each section it describes
- Role dashboards: admin, doctor, nurse, patient (Supabase Auth + RLS)
- Admin creates doctor/nurse accounts (temporary password to hand over, or
  email invite) from the Admin page — needs `SUPABASE_SERVICE_ROLE_KEY`
- Patient self-booking (30-minute slots, 14-day window, Cairo timezone)
- Awareness library with real articles, search and categories
- Contact form → admin inbox; patient scan/lab/report uploads (private)
- White design with soft muted pink accents; Arabic/English, light/dark

## Stack
React 19 + TanStack Start, Tailwind CSS 4, shadcn/ui, Recharts,
Supabase (Postgres + Auth + Row Level Security + Storage).

## Run locally
1. Create a Supabase project.
2. In the Supabase SQL editor run, in order:
   `drizzle/migrations/0000_obgyn_department.sql`, then
   `drizzle/migrations/0001_hayah_extras.sql`, then
   `drizzle/migrations/0002_booking_and_grants.sql` (booking RPC/policies —
   without it, choosing a doctor in booking fails to load time slots), then
   `drizzle/migrations/0003_doctor_isolation.sql` (doctor-scoped RLS: a
   doctor only sees his own patients/appointments/bills/files).
   `drizzle/migrations/0004_bilingual_names.sql` (English display
   names: `name_en`/`full_name_en` columns + seeded translations), then
   `drizzle/migrations/0005_doctor_schedule.sql` (doctors manage their
   own weekly clinic schedule; admin manages any doctor's), then
   `drizzle/migrations/0006_appointment_cancellation.sql` (doctor/patient/
   admin cancel an appointment with a reason; cancelled slots free up), then
   `drizzle/migrations/0007_doctor_specialty.sql` (admin sets a doctor's
   specialty at account creation; doctor edits his own specialty).
3. Optional test accounts (3 per role, not shown in the UI):
   run `docs/TEST_ACCOUNTS.sql`. Delete before real launch.
4. `cp .env.example .env` and fill in your Supabase values.
5. `npm install && npm run dev`

## Update the GitHub repo & share with the team
See `docs/DEPLOYMENT.md` for the full step-by-step: pushing this code to
https://github.com/Nabolya/hayah, inviting teammates as collaborators
(Settings → Collaborators), and deploying publicly on Vercel with the
required environment variables.

Tests: `npm test` · Typecheck: `npm run typecheck` · Build: `npm run build`
Database diagram: `docs/ERD.md`
