-- ============================================================
-- prediction_markets + prediction_leaderboard
-- ============================================================
--
-- Backfills tables that are already referenced by:
--   src/app/api/v1/predictions/live/route.ts  (GET + POST)
--   src/hooks/usePredictions.ts                (markets + leaderboard consumers)
--   supabase/migrations/20260423_enable_rls_on_public_data_tables.sql  (RLS policy lists)
--   supabase/migrations/20260423_harden_public_write_policies.sql       (write policy lists)
--
-- The Read API route already gracefully degrades when these tables are
-- absent (returns empty arrays), so production was never broken. But
-- E2E specs that navigate to /matches/live/[id] expect the realtime
-- prediction widgets to render with at least an empty market list, and
-- the RLS migrations failed to create the underlying schema before
-- enabling RLS on it.
--
-- Idempotent (`create table if not exists`) so it can land alongside
-- the earlier RLS migrations without ordering surprises.

-- ------------------------------------------------------------
-- prediction_markets
-- ------------------------------------------------------------

create table if not exists prediction_markets (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  type text not null,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  closes_at timestamptz,
  status text not null default 'open',
  total_votes integer not null default 0,
  votes jsonb not null default '{}'::jsonb,
  resolved_option_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint prediction_markets_type_valid
    check (type in ('next_goal', 'halftime_score', 'final_result', 'next_event')),
  constraint prediction_markets_status_valid
    check (status in ('open', 'closed', 'resolved'))
);

create index if not exists prediction_markets_match_id_idx
  on prediction_markets (match_id, created_at);

create index if not exists prediction_markets_status_idx
  on prediction_markets (status)
  where status = 'open';

create trigger prediction_markets_set_updated_at
  before update on prediction_markets
  for each row
  execute function update_updated_at_column();

comment on table prediction_markets is
  'Per-match live prediction markets (poll-style questions). Voted on via match_predictions; aggregated counts denormalized into votes jsonb for fast read.';

-- ------------------------------------------------------------
-- match_predictions (user vote rows)
-- ------------------------------------------------------------
--
-- The route at src/app/api/v1/predictions/live/route.ts inserts into
-- `match_predictions` (NOT the legacy `user_match_predictions` from
-- 20260413_create_prediction_leagues.sql, which has a different shape).

create table if not exists match_predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  match_id uuid not null references matches(id) on delete cascade,
  market_id uuid not null references prediction_markets(id) on delete cascade,
  option_id text not null,
  submitted_at timestamptz not null default now(),
  constraint match_predictions_unique_user_market
    unique (user_id, market_id)
);

create index if not exists match_predictions_match_id_idx
  on match_predictions (match_id);

create index if not exists match_predictions_user_id_idx
  on match_predictions (user_id);

comment on table match_predictions is
  'One row per (user, prediction_market) vote. Distinct from user_match_predictions (final-result league predictions).';

-- ------------------------------------------------------------
-- prediction_leaderboard (per-match scoring snapshot)
-- ------------------------------------------------------------

create table if not exists prediction_leaderboard (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references matches(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  points integer not null default 0,
  correct_predictions integer not null default 0,
  total_predictions integer not null default 0,
  rank integer,
  streak integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint prediction_leaderboard_unique_user_match
    unique (user_id, match_id)
);

create index if not exists prediction_leaderboard_match_points_idx
  on prediction_leaderboard (match_id, points desc);

create trigger prediction_leaderboard_set_updated_at
  before update on prediction_leaderboard
  for each row
  execute function update_updated_at_column();

comment on table prediction_leaderboard is
  'Denormalized per-match leaderboard snapshot. Recomputed by score_match_predictions(match_id) after each market resolution.';

-- ------------------------------------------------------------
-- RLS — these tables were already added to the public-read list in
-- 20260423_enable_rls_on_public_data_tables.sql, so we just enable
-- and define the read/write policies here.
-- ------------------------------------------------------------

alter table prediction_markets enable row level security;
alter table match_predictions enable row level security;
alter table prediction_leaderboard enable row level security;

-- Read-anyone (public match markets + leaderboards)
drop policy if exists prediction_markets_read on prediction_markets;
create policy prediction_markets_read on prediction_markets
  for select using (true);

drop policy if exists prediction_leaderboard_read on prediction_leaderboard;
create policy prediction_leaderboard_read on prediction_leaderboard
  for select using (true);

-- Vote rows: user can read their own + insert their own
drop policy if exists match_predictions_read_own on match_predictions;
create policy match_predictions_read_own on match_predictions
  for select using (auth.uid() = user_id);

drop policy if exists match_predictions_insert_own on match_predictions;
create policy match_predictions_insert_own on match_predictions
  for insert with check (auth.uid() = user_id);

-- Writes to markets + leaderboard are restricted to service-role
-- (no explicit policy = anon/authenticated cannot write under RLS).
