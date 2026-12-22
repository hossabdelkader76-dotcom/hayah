-- Article acceptance is ADMIN ONLY (supersedes 0008's doctor-or-admin rule).
-- A doctor/admin submits an article as draft/pending; it is NOT public
-- until an ADMIN accepts it (status -> published) or rejects it.
-- Doctors cannot accept/reject/publish ANY article, including a colleague's.
-- Enforced in RLS + trigger, not just the UI. Safe to re-run.

-- Read: public sees published only; author sees own; admin sees all.
-- (Doctors no longer see other doctors' unpublished articles.)
drop policy if exists "read published or staff articles" on public.articles;
create policy "read published or staff articles" on public.articles
  for select to anon, authenticated
  using (
    status = 'published'
    or author_id = (select auth.uid())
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

-- Update: author edits own article only while unpublished (resubmit as
-- pending); ONLY admin may review (publish/reject/unpublish) any article.
drop policy if exists "doctor update articles" on public.articles;
create policy "doctor update articles" on public.articles
  for update to authenticated
  using (
    (author_id = (select auth.uid()) and status <> 'published')
    or (select public.has_role((select auth.uid()), 'admin'))
  )
  with check (
    (author_id = (select auth.uid()) and status in ('draft','pending'))
    or (select public.has_role((select auth.uid()), 'admin'))
  );

drop policy if exists "admin delete articles" on public.articles;
create policy "admin delete articles" on public.articles
  for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Hard rule: publishing/rejecting requires an ADMIN. A doctor (author or
-- colleague) can never publish or reject. Direct publish is rejected.
create or replace function public.enforce_article_approval()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at = now();
  if tg_op = 'INSERT' and new.status = 'published' then
    raise exception 'articles must be submitted pending and accepted by an admin before publishing';
  end if;
  if tg_op = 'UPDATE' and new.status in ('published','rejected')
     and old.status is distinct from new.status then
    if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
      raise exception 'only an admin can accept or reject an article';
    end if;
    if new.status = 'published' then
      new.approved_by = auth.uid();
      new.approved_at = now();
      new.published_at = coalesce(new.published_at, now());
    end if;
  end if;
  if tg_op = 'UPDATE' and old.status = 'published' and new.status <> 'published'
     and (auth.uid() is null or not public.has_role(auth.uid(), 'admin')) then
    raise exception 'only an admin can unpublish an accepted article';
  end if;
  return new;
end $$;
drop trigger if exists articles_approval on public.articles;
create trigger articles_approval before insert or update on public.articles
  for each row execute function public.enforce_article_approval();
