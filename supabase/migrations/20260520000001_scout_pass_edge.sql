-- Scout Pass Edge MVP — new tables backing the $199 tier's 4 advertised features:
--   1. Live edge engine (model probability vs bookmaker odds)
--   2. In-play tactical edge alerts
--   3. Telegram & webhook signal push
--   4. Bookmaker odds tracking & ROI history
--
-- Spec: docs/specs/scout-pass-edge-mvp.md
-- Entitlement gating happens in app code via `hasAccess(..., 'scout_pass')`
-- (src/lib/entitlements.ts); these tables do not duplicate that check.

BEGIN;

-- ---------------------------------------------------------------------------
-- 1. scout_alert_subscriptions
-- Per-user notification channel preferences. One row per Scout Pass user.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scout_alert_subscriptions (
  id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_chat_id    TEXT,                                          -- NULL until /link command
  telegram_paused     BOOLEAN      NOT NULL DEFAULT FALSE,
  edge_threshold      NUMERIC(5,3) NOT NULL DEFAULT 0.05,            -- MVP fixed at 5%; V2 user-configurable
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_alert_subs_user_unique UNIQUE (user_id)
);

CREATE INDEX IF NOT EXISTS idx_scout_alert_subs_telegram
  ON scout_alert_subscriptions(telegram_chat_id)
  WHERE telegram_chat_id IS NOT NULL;

-- ---------------------------------------------------------------------------
-- 2. scout_webhooks
-- User-registered webhook endpoints. Max 3 enforced in app layer.
-- hmac_secret is generated server-side and returned ONCE at registration.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scout_webhooks (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  url         TEXT         NOT NULL,
  hmac_secret TEXT         NOT NULL,
  label       TEXT,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_webhooks_url_format CHECK (url ~ '^https://')
);

CREATE INDEX IF NOT EXISTS idx_scout_webhooks_user ON scout_webhooks(user_id);
CREATE INDEX IF NOT EXISTS idx_scout_webhooks_active
  ON scout_webhooks(user_id) WHERE is_active = TRUE;

-- ---------------------------------------------------------------------------
-- 3. scout_edge_signals
-- Detected edge opportunities — single source of truth for dispatch.
-- Deduped by (match_id, signal_type, dedup_key) to prevent re-alerting on
-- the same opportunity within an hour bucket.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scout_edge_signals (
  id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id       UUID         NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  signal_type    TEXT         NOT NULL CHECK (signal_type IN ('pre_match_edge', 'in_play_shift')),
  market         TEXT         NOT NULL DEFAULT 'h2h',
  outcome        TEXT         NOT NULL CHECK (outcome IN ('home', 'draw', 'away')),
  model_prob     NUMERIC(6,5) NOT NULL,
  bookmaker_prob NUMERIC(6,5) NOT NULL,
  edge_pct       NUMERIC(6,4) NOT NULL,
  best_odds      NUMERIC(8,3) NOT NULL,
  best_bookmaker TEXT,
  severity       TEXT         NOT NULL CHECK (severity IN ('medium', 'high', 'critical')),
  dedup_key      TEXT         NOT NULL,
  dispatched_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_edge_signals_dedup UNIQUE (match_id, signal_type, dedup_key)
);

CREATE INDEX IF NOT EXISTS idx_scout_edge_signals_match
  ON scout_edge_signals(match_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scout_edge_signals_undispatched
  ON scout_edge_signals(created_at) WHERE dispatched_at IS NULL;

-- ---------------------------------------------------------------------------
-- 4. scout_signal_log
-- One row per signal dispatched per user. Powers the ROI dashboard.
-- captured_odds is fixed at dispatch time so ROI reflects what the user
-- would have actually received, not later line movement.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scout_signal_log (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  signal_id       UUID         NOT NULL REFERENCES scout_edge_signals(id) ON DELETE CASCADE,
  channel         TEXT         NOT NULL CHECK (channel IN ('telegram', 'webhook')),
  captured_odds   NUMERIC(8,3) NOT NULL,
  outcome_correct BOOLEAN,                                            -- NULL until settle_signals.py runs
  settled_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_signal_log_dedup UNIQUE (user_id, signal_id, channel)
);

CREATE INDEX IF NOT EXISTS idx_scout_signal_log_user
  ON scout_signal_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scout_signal_log_unsettled
  ON scout_signal_log(settled_at) WHERE settled_at IS NULL;

-- ---------------------------------------------------------------------------
-- 5. scout_webhook_delivery_log
-- Per-attempt delivery record for retry + monitoring.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scout_webhook_delivery_log (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_id   UUID         NOT NULL REFERENCES scout_webhooks(id) ON DELETE CASCADE,
  signal_id    UUID         NOT NULL REFERENCES scout_edge_signals(id) ON DELETE CASCADE,
  attempt      INTEGER      NOT NULL DEFAULT 1,
  http_status  INTEGER,
  error_msg    TEXT,
  delivered    BOOLEAN      NOT NULL DEFAULT FALSE,
  attempted_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhook_delivery_signal
  ON scout_webhook_delivery_log(signal_id, webhook_id);
CREATE INDEX IF NOT EXISTS idx_webhook_delivery_pending
  ON scout_webhook_delivery_log(attempted_at) WHERE delivered = FALSE;

-- ---------------------------------------------------------------------------
-- 6. odds_captures
-- Time-series odds snapshots. Complements the single-point sb_* columns
-- on `predictions` by capturing opening / live / closing lines for ROI
-- analysis and tactical-shift detection.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS odds_captures (
  id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id      UUID         NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  snapshot_type TEXT         NOT NULL CHECK (snapshot_type IN ('opening', 'live', 'closing')),
  home_odds     NUMERIC(8,3),
  draw_odds     NUMERIC(8,3),
  away_odds     NUMERIC(8,3),
  home_prob     NUMERIC(6,5),
  draw_prob     NUMERIC(6,5),
  away_prob     NUMERIC(6,5),
  books_used    TEXT[],
  source        TEXT         NOT NULL DEFAULT 'the_odds_api',
  captured_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_odds_captures_match
  ON odds_captures(match_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_odds_captures_type
  ON odds_captures(match_id, snapshot_type);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- User-scoped tables: a user can see and mutate only their own rows.
-- Service role bypasses RLS for cron jobs (detect/settle/dispatch).
-- Public tables (scout_edge_signals, odds_captures) are read-only to anon;
-- writes go through service role from the Python pipeline.
-- ---------------------------------------------------------------------------

ALTER TABLE scout_alert_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE scout_webhooks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE scout_signal_log          ENABLE ROW LEVEL SECURITY;
ALTER TABLE scout_edge_signals        ENABLE ROW LEVEL SECURITY;
ALTER TABLE scout_webhook_delivery_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE odds_captures             ENABLE ROW LEVEL SECURITY;

-- user owns their subscription
CREATE POLICY scout_alert_subs_owner ON scout_alert_subscriptions
  FOR ALL TO authenticated
  USING  (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- user owns their webhooks
CREATE POLICY scout_webhooks_owner ON scout_webhooks
  FOR ALL TO authenticated
  USING  (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- user can read their own signal log; writes are service-role only
CREATE POLICY scout_signal_log_owner_read ON scout_signal_log
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Signals and odds captures: public read (no PII), service-role write.
-- This lets the dashboard render historical edge data without a service call.
CREATE POLICY scout_edge_signals_public_read ON scout_edge_signals
  FOR SELECT TO anon, authenticated USING (TRUE);

CREATE POLICY odds_captures_public_read ON odds_captures
  FOR SELECT TO anon, authenticated USING (TRUE);

-- Webhook delivery log: user can read attempts for their own webhooks
CREATE POLICY scout_webhook_delivery_owner_read ON scout_webhook_delivery_log
  FOR SELECT TO authenticated
  USING (webhook_id IN (SELECT id FROM scout_webhooks WHERE user_id = auth.uid()));

-- ---------------------------------------------------------------------------
-- updated_at trigger for scout_alert_subscriptions
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION scout_alert_subs_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS scout_alert_subs_updated_at ON scout_alert_subscriptions;
CREATE TRIGGER scout_alert_subs_updated_at
  BEFORE UPDATE ON scout_alert_subscriptions
  FOR EACH ROW EXECUTE FUNCTION scout_alert_subs_set_updated_at();

COMMIT;
