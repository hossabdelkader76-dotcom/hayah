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
- Arabic/English toggle and light/dark mode

## Stack
React 19 + TanStack Start, Tailwind CSS 4, shadcn/ui, Recharts, Supabase (Postgres + Auth + RLS).

## Run locally
1. Create your own Supabase project.
2. In the Supabase SQL editor run, in order: `drizzle/migrations/0000_obgyn_department.sql` (schema, policies, seed data), then `drizzle/migrations/0001_hayah_extras.sql` (contact messages + file uploads). Optional: `docs/BOOKING_DB.sql`.
3. `cp .env.example .env` and fill in your project's URL and publishable key.
4. `npm install && npm run dev`
5. Sign up. The first account becomes the admin (see `docs/DB_HARDENING.md` for the note on this).

Tests: `npm test`. Production build: `npm run build`.

Database diagram: `docs/ERD.md`.
