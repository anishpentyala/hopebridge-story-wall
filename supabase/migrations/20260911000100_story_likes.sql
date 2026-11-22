-- One like per (story, anonymous client). Only the service role (updateStoryLike Edge Function) touches this.
create table if not exists public.story_likes (
  story_id text not null,
  client_id text not null,
  created_at timestamptz not null default now(),
  primary key (story_id, client_id)
);
alter table public.story_likes enable row level security;
revoke all on table public.story_likes from anon, authenticated;
grant all on table public.story_likes to service_role;

-- Atomic, idempotent like / unlike. Returns the story's current like count,
-- or null when the story does not exist or is not approved.
-- The story row is locked first, so concurrent calls for one story are serialised and
-- the counter always matches the number of story_likes rows that were really inserted/deleted.
create or replace function public.toggle_story_like(
  p_story_id text,
  p_client_id text,
  p_action text
) returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_rows integer;
  v_likes integer;
begin
  if p_story_id is null or length(p_story_id) = 0 or length(p_story_id) > 128
     or p_client_id is null or length(p_client_id) = 0 or length(p_client_id) > 128 then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  if p_action is null or p_action not in ('like', 'unlike') then
    raise exception 'invalid action' using errcode = '22023';
  end if;

  perform 1 from public.stories where id::text = p_story_id and status = 'approved' for update;
  if not found then
    return null;
  end if;

  if p_action = 'like' then
    insert into public.story_likes (story_id, client_id) values (p_story_id, p_client_id)
      on conflict do nothing;
    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      update public.stories set likes = coalesce(likes, 0) + 1
        where id::text = p_story_id and status = 'approved';
    end if;
  else
    delete from public.story_likes where story_id = p_story_id and client_id = p_client_id;
    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      update public.stories set likes = greatest(0, coalesce(likes, 0) - 1)
        where id::text = p_story_id and status = 'approved';
    end if;
  end if;

  select coalesce(likes, 0) into v_likes from public.stories where id::text = p_story_id;
  return v_likes;
end;
$$;
revoke execute on function public.toggle_story_like(text, text, text) from public, anon, authenticated;
grant execute on function public.toggle_story_like(text, text, text) to service_role;
