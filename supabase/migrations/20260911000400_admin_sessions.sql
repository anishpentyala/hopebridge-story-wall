-- Server-side record of issued admin tokens so they can be revoked (logout) and expire.
create table if not exists public.admin_sessions (
  jti text primary key,
  expires_at timestamptz not null,
  revoked boolean not null default false
);
create index if not exists admin_sessions_expires_at_idx on public.admin_sessions (expires_at);
alter table public.admin_sessions enable row level security;
revoke all on table public.admin_sessions from anon, authenticated;
grant all on table public.admin_sessions to service_role;
-- No policies: only the service-role key used by the admin Edge Functions may access this table.
