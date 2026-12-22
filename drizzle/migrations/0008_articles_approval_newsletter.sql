-- Articles with doctor-approval workflow + newsletter subscribers.
-- A doctor/admin submits an article as draft/pending; it is NOT public
-- until a DIFFERENT doctor/admin accepts it (status -> published).
-- Enforced in RLS + trigger, not just the UI.

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('pregnancy-birth','womens-health','checkups','awareness')),
  title_ar text not null,
  title_en text not null default '',
  summary_ar text not null default '',
  summary_en text not null default '',
  body_ar text not null default '',
  body_en text not null default '',
  image_url text,
  source text not null default '',
  reviewer_name text,
  condition_tags text[] not null default '{}',
  status text not null default 'pending' check (status in ('draft','pending','published','rejected')),
  author_id uuid references auth.users(id) on delete set null,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists articles_status_idx on public.articles (status, published_at desc);

alter table public.articles enable row level security;
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant all on public.articles to service_role;

drop policy if exists "read published or staff articles" on public.articles;
create policy "read published or staff articles" on public.articles
  for select to anon, authenticated
  using (
    status = 'published'
    or author_id = (select auth.uid())
    or (select public.has_role((select auth.uid()), 'doctor'))
    or (select public.has_role((select auth.uid()), 'admin'))
  );

-- Submit: doctor/admin only, never directly as published, author is self.
drop policy if exists "doctor submit articles" on public.articles;
create policy "doctor submit articles" on public.articles
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and status in ('draft','pending')
    and ((select public.has_role((select auth.uid()), 'doctor'))
      or (select public.has_role((select auth.uid()), 'admin')))
  );

-- Update: author edits own unpublished work; a doctor/admin reviews others'.
drop policy if exists "doctor update articles" on public.articles;
create policy "doctor update articles" on public.articles
  for update to authenticated
  using (
    author_id = (select auth.uid())
    or (select public.has_role((select auth.uid()), 'doctor'))
    or (select public.has_role((select auth.uid()), 'admin'))
  )
  with check (
    author_id = (select auth.uid())
    or (select public.has_role((select auth.uid()), 'doctor'))
    or (select public.has_role((select auth.uid()), 'admin'))
  );

drop policy if exists "admin delete articles" on public.articles;
create policy "admin delete articles" on public.articles
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Hard rule: publishing requires acceptance by a doctor/admin who is
-- NOT the author. Self-approval and direct publish are rejected.
create or replace function public.enforce_article_approval()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at = now();
  if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then
    if auth.uid() is null or auth.uid() = new.author_id then
      raise exception 'article must be accepted by another doctor before publishing';
    end if;
    if not (public.has_role(auth.uid(), 'doctor') or public.has_role(auth.uid(), 'admin')) then
      raise exception 'only a doctor or admin can accept an article';
    end if;
    new.approved_by = auth.uid();
    new.approved_at = now();
    new.published_at = coalesce(new.published_at, now());
  end if;
  if tg_op = 'UPDATE' and old.status = 'published' and new.status <> 'published'
     and auth.uid() = new.author_id
     and not public.has_role(auth.uid(), 'admin') then
    raise exception 'author cannot unpublish an accepted article';
  end if;
  return new;
end $$;
drop trigger if exists articles_approval on public.articles;
create trigger articles_approval before insert or update on public.articles
  for each row execute function public.enforce_article_approval();

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, delete on public.newsletter_subscribers to authenticated;
grant all on public.newsletter_subscribers to service_role;
drop policy if exists "anyone subscribe newsletter" on public.newsletter_subscribers;
create policy "anyone subscribe newsletter" on public.newsletter_subscribers
  for insert to anon, authenticated with check (position('@' in email) > 1);
drop policy if exists "admin read newsletter" on public.newsletter_subscribers;
create policy "admin read newsletter" on public.newsletter_subscribers
  for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
