-- stories.comments_count is already maintained by the existing triggers on story_comments
-- (trg_comments_insert -> increment_story_comment_count, trg_comments_delete -> decrement_story_comment_count).
-- Do NOT add another trigger, and the app must never increment comments_count itself, or comments are counted twice.
-- This migration only pins the search_path of those existing functions (Supabase security advisor:
-- function_search_path_mutable). It is a no-op where the functions do not exist.
do $$
begin
  if to_regprocedure('public.increment_story_comment_count()') is not null then
    alter function public.increment_story_comment_count() set search_path = public;
  end if;
  if to_regprocedure('public.decrement_story_comment_count()') is not null then
    alter function public.decrement_story_comment_count() set search_path = public;
  end if;
end $$;
