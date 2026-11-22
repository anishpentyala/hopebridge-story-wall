-- Story creation is deliberately server-only. The submitStory Edge Function
-- uses the service role after moderation; browsers only receive the anon key.
-- This database permission is the final backstop if someone bypasses the UI.
revoke insert, update, delete on table public.stories from anon, authenticated;

-- Comments are public content too and must pass the same server-side policy.
revoke insert on table public.story_comments from anon, authenticated;
