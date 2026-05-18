-- ScoutEdge T10 Phase 3 follow-up: team_weekly_brief
--
-- Backing table for the LLM-generated weekly Press Box Brief module.
-- A scheduled job (Vercel cron / GitHub Action — see docs) regenerates
-- one row per team per ISO week. The PressBoxBrief server component reads
-- this table at render time and falls back to the deterministic stub in
-- src/lib/intelligence/press-box-brief.ts when no row exists for the
-- requested (team_slug, iso_week) pair.

BEGIN;

CREATE TABLE IF NOT EXISTS team_weekly_brief (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  team_slug     TEXT         NOT NULL,
  iso_week      TEXT         NOT NULL,
  generated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  bullets       JSONB        NOT NULL,
  model         TEXT         NOT NULL,
  prompt_hash   TEXT,
  CONSTRAINT team_weekly_brief_team_week_unique UNIQUE (team_slug, iso_week)
);

CREATE INDEX IF NOT EXISTS team_weekly_brief_team_slug_idx
  ON team_weekly_brief (team_slug);

CREATE INDEX IF NOT EXISTS team_weekly_brief_iso_week_idx
  ON team_weekly_brief (iso_week);

ALTER TABLE team_weekly_brief ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'team_weekly_brief'
      AND policyname = 'team_weekly_brief read-public'
  ) THEN
    CREATE POLICY "team_weekly_brief read-public"
      ON team_weekly_brief FOR SELECT USING (true);
  END IF;
END $$;

COMMIT;
