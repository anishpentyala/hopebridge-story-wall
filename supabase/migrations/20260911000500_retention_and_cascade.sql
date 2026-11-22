-- 1) story_delete_tokens: SHA-256 of a secret handed to the submitter, so they can later delete their own
-- anonymous story. Kept in its own service-role-only table (not a column on stories) so the public
-- `stories` table never holds anything secret and browser reads of it need no column-level grants.
create table if not exists public.story_delete_tokens (
  story_id text primary key,
  token_hash text not null,
  created_at timestamptz not null default now()
);
alter table public.story_delete_tokens enable row level security;
revoke all on table public.story_delete_tokens from anon, authenticated;
grant all on table public.story_delete_tokens to service_role;

-- 2) Retention for security bookkeeping tables.
create or replace function public.purge_old_security_rows()
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if to_regclass('public.admin_login_attempts') is not null then
    delete from public.admin_login_attempts where attempted_at < now() - interval '24 hours';
  end if;
  if to_regclass('public.rate_limit_events') is not null then
    delete from public.rate_limit_events where created_at < now() - interval '24 hours';
  end if;
  if to_regclass('public.admin_sessions') is not null then
    delete from public.admin_sessions where expires_at < now() - interval '24 hours';
  end if;
end;
$$;
revoke execute on function public.purge_old_security_rows() from public, anon, authenticated;
grant execute on function public.purge_old_security_rows() to service_role;

-- Schedule daily when pg_cron is available; silently skip otherwise.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'purge-old-security-rows';
    perform cron.schedule('purge-old-security-rows', '17 3 * * *', 'select public.purge_old_security_rows()');
  end if;
exception when others then
  raise notice 'Could not schedule purge_old_security_rows: %', sqlerrm;
end $$;

-- 3) Deleting a story also removes its comments, likes and reports (the FK state of the
-- hand-made tables is unknown, so this does not rely on ON DELETE CASCADE).
create or replace function public.delete_story_dependents()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if to_regclass('public.story_comments') is not null then
    delete from public.story_comments where story_id::text = old.id::text;
  end if;
  if to_regclass('public.story_likes') is not null then
    delete from public.story_likes where story_id = old.id::text;
  end if;
  if to_regclass('public.story_reports') is not null then
    delete from public.story_reports where content_type = 'story' and content_id = old.id::text;
  end if;
  if to_regclass('public.story_delete_tokens') is not null then
    delete from public.story_delete_tokens where story_id = old.id::text;
  end if;
  return old;
end;
$$;
revoke execute on function public.delete_story_dependents() from public, anon, authenticated;

do $$
begin
  if to_regclass('public.stories') is not null then
    drop trigger if exists stories_delete_dependents on public.stories;
    create trigger stories_delete_dependents
      before delete on public.stories
      for each row execute function public.delete_story_dependents();
  end if;
end $$;
