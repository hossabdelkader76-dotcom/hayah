# Hayah (حياة) — Obstetrics & Gynecology Hospital Information System

A bilingual (Arabic RTL / English) web app for an Obstetrics & Gynecology department. Doctors, nurses, patients and admins each get their own dashboard, backed by a PostgreSQL database with row-level security.

## Features
- Role-based dashboards: admin, doctor, nurse, patient
- Patient self-booking (30-minute slots, 14-day window, Cairo timezone)
- Admin analytics: revenue vs. outstanding, cases per doctor, patients by status, patient search
- Price list, billing, nurse tasks, patient vitals and pregnancy tracking
- Contact form on the home page and an admin inbox for the messages
- Patient scan / lab / report uploads (private storage, signed links)
- Awareness library with admin article editor
- Arabic/English toggle, light/dark mode, and two color palettes (light pink and light blue)
- Admin user management: approve doctors and nurses by changing a user's role
- One-click demo accounts for every role (optional)

## Stack
React 19 + TanStack Start, Tailwind CSS 4, shadcn/ui, Recharts, Supabase (Postgres + Auth + RLS).

## Run locally
1. Create your own Supabase project.
2. In the Supabase SQL editor run, in order: `drizzle/migrations/0000_obgyn_department.sql` (schema, policies, seed data), then `drizzle/migrations/0001_hayah_extras.sql` (contact messages + file uploads). Optional: `docs/BOOKING_DB.sql`.
3. `cp .env.example .env` and fill in your project's URL and publishable key.
4. `npm install && npm run dev`
5. Sign up. The first account becomes the admin (see `docs/DB_HARDENING.md` for the note on this).

## Demo accounts (optional)
Run `docs/DEMO_ACCOUNTS.sql` in the Supabase SQL editor. It creates `admin@`, `doctor@`, `nurse@` and `patient@hayah.demo` (password `Hayah@2026`), each linked to seeded data. Set `VITE_SHOW_DEMO_LOGIN=true` in `.env` to show the one-click demo panel on the home page. Delete the accounts (`delete from auth.users where email like '%@hayah.demo';`) and the variable before real use.

## Put it online (Vercel)
1. Push the repo to GitHub, then import it at vercel.com.
2. Add these environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (and optionally `VITE_SHOW_DEMO_LOGIN=true`).
3. Deploy. In Supabase, add the Vercel address under Authentication > URL Configuration.

Tests: `npm test`. Production build: `npm run build`.

Database diagram: `docs/ERD.md`.
