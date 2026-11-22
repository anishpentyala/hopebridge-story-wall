-- Lock down public.stories and public.story_comments.
-- These tables were created by hand in the dashboard, so everything here is defensive:
-- it is a no-op for a table that does not exist and compares nothing against assumed column types.
-- The service-role key (used by every Edge Function) bypasses RLS, so the functions keep working.
do $$
declare
  t text;
  pol record;
begin
  foreach t in array array['stories', 'story_comments'] loop
    if to_regclass('public.' || t) is null then
      continue;
    end if;

    execute format('alter table public.%I enable row level security', t);

    -- Browsers (anon / authenticated) may never write; all writes go through Edge Functions.
    execute format('revoke insert, update, delete, truncate, references, trigger on table public.%I from anon, authenticated', t);

    -- Drop every pre-existing policy (e.g. a hand-made "allow all" read policy would be OR-ed
    -- with ours and leak pending stories). Ours are recreated below.
    for pol in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy if exists %I on public.%I', pol.policyname, t);
    end loop;
  end loop;

  if to_regclass('public.stories') is not null then
    -- Public may only read approved stories.
    create policy stories_public_read_approved on public.stories
      for select to anon, authenticated
      using (status = 'approved');
  end if;

  if to_regclass('public.stories') is not null and to_regclass('public.story_comments') is not null then
    -- Public may only read comments whose parent story is approved.
    -- Ids are compared as text because the column types are not known from this repo.
    create policy story_comments_public_read_approved on public.story_comments
      for select to anon, authenticated
      using (exists (
        select 1 from public.stories s
        where s.id::text = story_comments.story_id::text and s.status = 'approved'
      ));
  end if;
end $$;

-- public.admin_programs is not used by the current site, yet had public insert/update/delete policies.
-- Remove the public write paths (reads are left as they were).
do $$
declare
  pol record;
begin
  if to_regclass('public.admin_programs') is null then
    return;
  end if;
  execute 'revoke insert, update, delete, truncate, references, trigger on table public.admin_programs from anon, authenticated';
  for pol in select policyname from pg_policies
             where schemaname = 'public' and tablename = 'admin_programs' and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL') loop
    execute format('drop policy if exists %I on public.admin_programs', pol.policyname);
  end loop;
end $$;
