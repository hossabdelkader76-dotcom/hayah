# Hayah — Repo, Team Sharing & Vercel Deployment Guide

## 1) Put this code into the GitHub repo (Nabolya/hayah)
The repo owner (Nabolya) or a collaborator with write access must do this.
From the unzipped project folder:

```bash
git init
git add .
git commit -m "Hayah: patient-facing site, soft pink theme, staff accounts by admin"
git branch -M main
git remote add origin https://github.com/Nabolya/hayah.git
git push -u origin main --force-with-lease   # only if replacing old code on purpose
```

If the repo already has code you want to keep, clone it first, copy these
files over it, then commit and push normally (no --force).

Never commit `.env` — it is already in `.gitignore`. Only `.env.example`
(variable names, no values) goes to GitHub.

## 2) Let the team see and edit it
Repo owner: GitHub repo → **Settings → Collaborators → Add people** →
enter each teammate's GitHub username/email → role **Write** (can push) or
**Admin** (full control). They accept the email invite, then:

```bash
git clone https://github.com/Nabolya/hayah.git
cd hayah
npm install
cp .env.example .env   # fill Supabase values (ask owner, never commit)
npm run dev
```

Team workflow: each member works on a branch (`git checkout -b my-change`),
pushes it, and opens a Pull Request; the owner merges into `main`.
Every push to `main` auto-deploys on Vercel (step 3).

## 3) Deploy publicly on Vercel
1. Go to vercel.com → **Add New → Project** → import `Nabolya/hayah`.
2. Framework preset: TanStack Start / Vite (auto-detected). Build command
   `npm run build`, no output-directory override needed.
3. **Environment Variables** — add all of these (Production + Preview):
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID`
   - `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_PROJECT_ID`
   - `SUPABASE_SERVICE_ROLE_KEY`  ← server-only secret, enables the admin
     "create doctor/nurse account" feature. Never prefix it with VITE_.
4. Deploy. You get a public URL like `https://hayah.vercel.app`.
5. In Supabase → **Authentication → URL Configuration**: set Site URL to the
   Vercel URL and add it (plus `http://localhost:3000`) to Redirect URLs,
   so email confirmation / password reset / staff invites link back correctly.
6. For real invite/reset emails, configure custom SMTP in
   Supabase → Authentication → Emails (the built-in sender is rate-limited).

## 4) Before real launch checklist
- Run both migrations + review `docs/DB_HARDENING.md`.
- Delete test accounts: `delete from auth.users where email like '%@hayah.test';`
- Replace contact details in `src/data/clinic.ts` (`clinicContact`) with the
  real address/phones/email.
- Have a department doctor review the awareness articles
  (`src/data/articles.ts`) and add reviewer names.
- Confirm prices, doctor names/schedules and services in the database.
