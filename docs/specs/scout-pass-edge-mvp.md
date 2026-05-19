# Scout Pass Edge MVP — Engineering Spec

**Status**: Draft — 2026-05-19  
**Tournament start**: WC2026, June 11 2026 (23 days away)  
**Tier**: Scout Pass ($199, `entitlement_type = 'scout_pass'` in `user_entitlements`)  
**Audience**: Engineers sizing and implementing this work

---

## 1. Goals & Non-Goals

### Will ship (MVP, by June 9)

- **Pre-match edge signals**: detect when `value_bets.edge >= 0.05` for an upcoming match, fan-out to subscribed Scout Pass users via Telegram DM and/or registered HTTPS webhook
- **Telegram delivery**: user links their Telegram account via a token flow; bot sends a formatted DM per signal
- **Webhook delivery**: HMAC-signed JSON POST to a user-registered URL; retry 3x on failure; idempotency via signal ID
- **Signal log**: persist every signal sent to a user as a `scout_signal_log` row capturing market, edge%, and captured decimal odds at time of dispatch
- **ROI dashboard**: `GET /api/scout/roi` + `src/app/[locale]/dashboard/scout/` page showing hit rate, hypothetical flat-stake ROI, signal history — informational only, no real-money integration

### Out of scope for MVP

- In-play tactical signals (red card / key sub flipping model prob ≥ 8%) — V2
- Custom per-user edge thresholds — V2
- Webhook retry UI / manual resend — V2
- Discord bot — V3
- CSV/PDF export of ROI history — V3
- Historical backtest comparison vs. bookmaker closing line — V3
- Real-money sportsbook integration — never

---

## 2. Odds Data Provider Recommendation

### Options Evaluated

| Provider | Coverage | API Style | Pricing (approx) | Notes |
|----------|----------|-----------|------------------|-------|
| **The Odds API** (the-odds-api.com) | WC2026 confirmed (`soccer_fifa_world_cup` sport key) | REST, JSON | Free: 500 req/mo; ~$79/mo for 30K req | **Already integrated** in `sportsbook.py`; ODDS_API_KEY in GitHub secrets |
| OddsJam | WC2026 likely; broader market coverage (Asian lines, player props) | REST | $99–299/mo | More data but migration cost; overkill for h2h only |
| Pinnacle API | Best closing line accuracy | Direct feed, not REST | Requires direct arrangement | No simple plan; integration from scratch |

### Recommendation: The Odds API

The integration exists at `scoutedge_intelligence/scoutedge_intelligence/sources/sportsbook.py`.  
`ODDS_API_KEY` is already in GitHub Actions secrets.  
WC2026 under `soccer_fifa_world_cup` is confirmed live in the codebase.

**Quota concern**: The existing `precompute_predictions` job (every 6h) plus the new `ingest_odds` and `detect_edge_signals` jobs will consume significantly more quota. Estimate for tournament period (June 11–July 19):

- `precompute_predictions` (6h): 4 runs/day × ~8 matches/day × 1 API call = ~32 calls/day
- `ingest_odds` (15 min during match windows): 4 calls/h × 3h/match × 4 matches/day = ~48 calls/day
- `detect_edge_signals` (30 min): 48 calls/day (fetches current odds for upcoming matches batch)
- Total peak: ~130 calls/day × 39 days = ~5,100 calls for the tournament

The Free tier (500 req/mo) is already saturated by the existing service. **Upgrade to Standard ($79/month) immediately.** Two billing months (June + July) = $158. Verify current plan against `ODDS_API_KEY` quota before deploying new jobs.

---

## 3. Data Model

### New Tables

#### `scout_alert_subscriptions`

Stores per-user notification channel preferences for Scout Pass.

```sql
CREATE TABLE scout_alert_subscriptions (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_chat_id    TEXT,                          -- NULL until linked
  telegram_paused     BOOLEAN     NOT NULL DEFAULT FALSE,
  edge_threshold      NUMERIC(5,3) NOT NULL DEFAULT 0.05, -- MVP: fixed, V2: user-configurable
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_alert_subs_user_unique UNIQUE (user_id)
);

CREATE INDEX idx_scout_alert_subs_telegram ON scout_alert_subscriptions(telegram_chat_id)
  WHERE telegram_chat_id IS NOT NULL;
```

#### `scout_webhooks`

One or more webhook endpoints per user (max 3 in MVP).

```sql
CREATE TABLE scout_webhooks (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  url         TEXT        NOT NULL,
  hmac_secret TEXT        NOT NULL,  -- generated server-side, returned once at registration
  label       TEXT,
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scout_webhooks_user ON scout_webhooks(user_id);
```

#### `scout_edge_signals`

Detected edge opportunities. Source of truth for dispatch. Deduped by `(match_id, signal_type, dedup_key)`.

```sql
CREATE TABLE scout_edge_signals (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id      UUID        NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  signal_type   TEXT        NOT NULL CHECK (signal_type IN ('pre_match_edge', 'in_play_shift')),
  market        TEXT        NOT NULL DEFAULT 'h2h',
  outcome       TEXT        NOT NULL CHECK (outcome IN ('home', 'draw', 'away')),
  model_prob    NUMERIC(6,5) NOT NULL,
  bookmaker_prob NUMERIC(6,5) NOT NULL,
  edge_pct      NUMERIC(6,4) NOT NULL,
  best_odds     NUMERIC(8,3) NOT NULL,
  best_bookmaker TEXT,
  severity      TEXT        NOT NULL CHECK (severity IN ('medium', 'high', 'critical')),
  dedup_key     TEXT        NOT NULL,  -- e.g. "{match_id}:{outcome}:{hour_bucket}"
  dispatched_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_edge_signals_dedup UNIQUE (match_id, signal_type, dedup_key)
);

CREATE INDEX idx_scout_edge_signals_match ON scout_edge_signals(match_id, created_at DESC);
CREATE INDEX idx_scout_edge_signals_dispatched ON scout_edge_signals(dispatched_at)
  WHERE dispatched_at IS NULL;
```

#### `scout_signal_log`

One row per signal dispatched per user. Powers ROI history.

```sql
CREATE TABLE scout_signal_log (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  signal_id       UUID        NOT NULL REFERENCES scout_edge_signals(id) ON DELETE CASCADE,
  channel         TEXT        NOT NULL CHECK (channel IN ('telegram', 'webhook')),
  captured_odds   NUMERIC(8,3) NOT NULL,  -- decimal odds at dispatch time
  outcome_correct BOOLEAN,                -- NULL until match resolves
  settled_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT scout_signal_log_dedup UNIQUE (user_id, signal_id, channel)
);

CREATE INDEX idx_scout_signal_log_user ON scout_signal_log(user_id, created_at DESC);
CREATE INDEX idx_scout_signal_log_unsettled ON scout_signal_log(settled_at)
  WHERE settled_at IS NULL;
```

#### `scout_webhook_delivery_log`

Tracks delivery attempts for retry and monitoring.

```sql
CREATE TABLE scout_webhook_delivery_log (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  webhook_id  UUID        NOT NULL REFERENCES scout_webhooks(id) ON DELETE CASCADE,
  signal_id   UUID        NOT NULL REFERENCES scout_edge_signals(id) ON DELETE CASCADE,
  attempt     INTEGER     NOT NULL DEFAULT 1,
  http_status INTEGER,
  error_msg   TEXT,
  delivered   BOOLEAN     NOT NULL DEFAULT FALSE,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webhook_delivery_signal ON scout_webhook_delivery_log(signal_id, webhook_id);
CREATE INDEX idx_webhook_delivery_retry ON scout_webhook_delivery_log(attempted_at)
  WHERE delivered = FALSE;
```

#### `odds_captures`

Time-series odds snapshots per match (beyond the single point-in-time stored in `predictions.sb_*`).

```sql
CREATE TABLE odds_captures (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id    UUID        NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  snapshot_type TEXT      NOT NULL CHECK (snapshot_type IN ('opening', 'live', 'closing')),
  home_odds   NUMERIC(8,3),
  draw_odds   NUMERIC(8,3),
  away_odds   NUMERIC(8,3),
  home_prob   NUMERIC(6,5),
  draw_prob   NUMERIC(6,5),
  away_prob   NUMERIC(6,5),
  books_used  TEXT[],
  source      TEXT        NOT NULL DEFAULT 'the_odds_api',
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_odds_captures_match ON odds_captures(match_id, captured_at DESC);
CREATE INDEX idx_odds_captures_type ON odds_captures(match_id, snapshot_type);
```

### Existing Tables Referenced

- `matches` (`id UUID`, `kickoff_utc`, `match_status`, `home_team_id`, `away_team_id`) — `20260331000000_create_core_football_schema.sql`
- `value_bets` (`match_id`, `edge`, `our_probability`, `market_probability`, `best_odds`, `best_bookmaker`, `signal_strength`) — no tracked DDL; exists in prod
- `predictions` (`value_edge_pct NUMERIC(6,3)`, `sb_home_win_prob`, `sb_source`) — `20260505100002_wc2026_predictions_audits.sql`
- `user_entitlements` (`user_id`, `entitlement_type = 'scout_pass'`, `valid_until`) — `20260421_create_entitlements.sql`

Migration prefix: `20260520000001_scout_pass_edge.sql`.

---

## 4. API Surface

All Scout Pass endpoints use `Authorization: Bearer <supabase_jwt>`. A new helper `requireScoutPass(req)` in `src/lib/scout-pass/auth.ts` validates the token via `getSupabaseForUser(token).auth.getUser()` then checks `user_entitlements` for an active `scout_pass` row. Returns `null` on failure; callers return 401/403.

The dispatch endpoint uses the existing service-role pattern from `src/app/api/push/send/route.ts`: `safeCompare(authHeader, 'Bearer ${SUPABASE_SERVICE_ROLE_KEY}')`.

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| `GET` | `/api/scout/signals` | Scout Pass JWT | Recent signals sent to user (last 50) |
| `GET` | `/api/scout/roi` | Scout Pass JWT | Hit rate, avg edge, hypothetical ROI |
| `GET` | `/api/scout/webhooks` | Scout Pass JWT | List user's registered webhooks |
| `POST` | `/api/scout/webhooks` | Scout Pass JWT | Register a new webhook URL (max 3) |
| `DELETE` | `/api/scout/webhooks/[id]` | Scout Pass JWT | Remove a webhook |
| `POST` | `/api/scout/telegram/link` | Scout Pass JWT | Generate a 6-char link token (10 min TTL, stored in Redis) |
| `DELETE` | `/api/scout/telegram` | Scout Pass JWT | Unlink Telegram account |
| `POST` | `/api/scout/dispatch` | Service role key | Internal: fan-out a signal to all subscribed users |

All responses follow the existing envelope: `{ status: 'ok'|'error', data, meta?, error? }` from `src/lib/api-v1/response.ts`.

---

## 5. Telegram Bot Design

### Registration Flow

1. User visits Alert Settings tab in Scout Pass dashboard
2. UI calls `POST /api/scout/telegram/link` → server generates a 6-character alphanumeric token, stores in Upstash Redis with `TTL = 600s` under key `telegram_link:{token}` → value `user_id`
3. UI displays: "Send `/link ABC123` to @ScoutEdgeBot on Telegram"
4. User opens Telegram, sends `/link ABC123` to the bot
5. Bot handler verifies token exists in Redis, fetches `user_id`, upserts `telegram_chat_id` into `scout_alert_subscriptions`, deletes Redis key
6. Bot replies: "Linked. You'll receive pre-match edge alerts here."

The bot runs in **polling mode** via a new GitHub Actions job (`telegram_bot`) that runs as a long-lived process. Polling is simpler given the existing batch-job infrastructure — no persistent server needed.

**Alternative**: Webhook mode (requires HTTPS endpoint, lower latency). Out of scope MVP; revisit if polling proves unreliable.

### Commands

| Command | Response |
|---------|----------|
| `/start` | Intro message + link instructions |
| `/link <token>` | Links account, confirms |
| `/pause` | Sets `telegram_paused = TRUE` |
| `/resume` | Sets `telegram_paused = FALSE` |
| `/signals` | Last 5 signals sent to this user |
| `/help` | Command list |

### Rate Limits

Telegram Bot API: 30 messages/second, 20 messages/minute per group. For individual DMs there is no enforced rate limit from Telegram, but ScoutEdge will self-impose: max 5 signals per user per match (dedup by `dedup_key`).

### Implementation

New module: `scoutedge_intelligence/scoutedge_intelligence/bot/telegram_bot.py`  
Library: `python-telegram-bot>=21.0` (async-native).  
Bot token: `TELEGRAM_BOT_TOKEN` env var (add to GitHub Actions secrets and `.env.example`).

---

## 6. Webhook Delivery Design

### Payload Schema

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "signal_type": "pre_match_edge",
  "match_id": "uuid",
  "home_team": "Brazil",
  "away_team": "Germany",
  "kickoff_utc": "2026-06-21T19:00:00Z",
  "market": "h2h",
  "outcome": "home",
  "model_prob": 0.62,
  "bookmaker_implied_prob": 0.53,
  "edge_pct": 0.09,
  "best_odds": 1.89,
  "best_bookmaker": "pinnacle",
  "severity": "high",
  "captured_at": "2026-06-21T15:34:07Z"
}
```

### HMAC Signing

Header: `X-ScoutEdge-Signature: sha256=<hex>`

Signature computed as:
```
HMAC-SHA256(key=webhook.hmac_secret, message=raw_request_body_bytes)
```

Reuses the `createHmac('sha256', secret).update(body).digest('hex')` pattern from `src/app/api/newsletter/subscribe/route.ts`.

The `hmac_secret` is generated server-side at webhook registration (`crypto.randomBytes(32).toString('hex')`), stored in `scout_webhooks.hmac_secret`, returned once to the caller in the POST response. Never re-exposed after creation.

### Retry Policy

Delivery attempted from `/api/scout/dispatch` (sync, with a 4s timeout per endpoint).

Failed deliveries (non-2xx or timeout) are logged to `scout_webhook_delivery_log`. A GitHub Actions job `retry_webhooks` (every 5 min) picks up `delivered = FALSE` rows within the last hour and retries up to 3 times total. Backoff: attempt 1 → immediate, attempt 2 → 5 min, attempt 3 → 15 min. After attempt 3, `delivered` remains FALSE and the row is left for monitoring; no further retries.

### Idempotency

Callers should de-duplicate on `id` (UUID, globally unique per signal event). The same signal is never re-dispatched to the same webhook within a 24h window (enforced via `scout_webhook_delivery_log` unique check before dispatch).

### Deliverability Monitoring

A Supabase query for `delivered = FALSE AND attempted_at < NOW() - INTERVAL '1h'` counts stuck deliveries. Wire into the existing cron-failure GitHub issue reporter in `notify-failure` job (`.github/workflows/scoutedge_intelligence_cron.yml`).

---

## 7. Signal Detection Pipeline

### Where It Runs

New GitHub Actions jobs in `.github/workflows/scoutedge_intelligence_cron.yml`:

```yaml
detect_signals:
  name: Detect Edge Signals (every 30 min)
  runs-on: ubuntu-latest
  if: >-
    (github.event_name == 'workflow_dispatch' && inputs.job == 'detect_signals') ||
    (github.event_name == 'schedule' && startsWith(github.event.schedule, '*/30'))
  concurrency:
    group: detect_signals
    cancel-in-progress: true
```

Schedule trigger: `- cron: '*/30 * * * *'` (added alongside existing `*/30` attribution job).

### New Script

`scoutedge_intelligence/scoutedge_intelligence/scripts/detect_edge_signals.py`

Logic:
1. Query `value_bets` for rows where `edge >= EDGE_THRESHOLD` (default 0.05) and `match.kickoff_utc BETWEEN NOW() AND NOW() + 24h` and `match.match_status = 'scheduled'`
2. For each qualifying row, compute `dedup_key = f"{match_id}:{outcome}:{kickoff_utc[:13]}"` (hour-bucket)
3. Upsert into `scout_edge_signals` (ON CONFLICT DO NOTHING via the UNIQUE index)
4. For newly inserted rows only (i.e., where upsert inserted, not ignored), HTTP POST to `SCOUTEDGE_DISPATCH_URL` (`/api/scout/dispatch`) authenticated with `SUPABASE_SERVICE_ROLE_KEY`
5. Update `scout_edge_signals.dispatched_at = NOW()`

Severity mapping:
- `edge >= 0.12` → `critical`
- `edge >= 0.08` → `high`
- `edge >= 0.05` → `medium`

### Deduplication

The UNIQUE constraint on `(match_id, signal_type, dedup_key)` in `scout_edge_signals` is the primary dedup gate. Secondary: the dispatch endpoint checks `dispatched_at IS NOT NULL` before fanning out.

### Pre-Match vs. In-Play

MVP ships pre-match only. In-play detection (V2) will add a second polling path using `MatchIncidentPayload` events from API-Football (already have `API_FOOTBALL_KEY` in secrets) — specifically `type IN ('red_card', 'substitution')` that trigger a model re-run via `TripleLayerEngine` and compare the new probability to the pre-match value.

---

## 8. ROI Dashboard

### Queries

**Summary** (`GET /api/scout/roi`):

```sql
SELECT
  COUNT(*)                                                        AS total_signals,
  COUNT(*) FILTER (WHERE outcome_correct = TRUE)                  AS winning_signals,
  ROUND(
    COUNT(*) FILTER (WHERE outcome_correct = TRUE)::NUMERIC /
    NULLIF(COUNT(*) FILTER (WHERE outcome_correct IS NOT NULL), 0)
  , 3)                                                            AS hit_rate,
  ROUND(AVG(s.edge_pct), 4)                                       AS avg_edge_pct,
  ROUND(
    SUM(CASE WHEN sl.outcome_correct THEN sl.captured_odds - 1 ELSE -1 END) /
    NULLIF(COUNT(*) FILTER (WHERE outcome_correct IS NOT NULL), 0)
  , 3)                                                            AS flat_stake_roi
FROM scout_signal_log sl
JOIN scout_edge_signals s ON s.id = sl.signal_id
WHERE sl.user_id = $1
  AND sl.channel = 'telegram'  -- or parameterize
GROUP BY sl.user_id
```

Unsettled signals (`outcome_correct IS NULL`) are excluded from ROI/hit_rate denominator but shown in `total_signals`.

**Signal list** (`GET /api/scout/signals`):

```sql
SELECT
  sl.id, sl.channel, sl.captured_odds, sl.outcome_correct, sl.settled_at, sl.created_at,
  s.match_id, s.outcome, s.edge_pct, s.severity, s.model_prob, s.bookmaker_prob,
  m.kickoff_utc,
  ht.name AS home_team, at.name AS away_team
FROM scout_signal_log sl
JOIN scout_edge_signals s ON s.id = sl.signal_id
JOIN matches m ON m.id = s.match_id
JOIN teams ht ON ht.id = m.home_team_id
JOIN teams at ON at.id = m.away_team_id
WHERE sl.user_id = $1
ORDER BY sl.created_at DESC
LIMIT 50
```

### Result Settlement

A new GitHub Actions job `settle_signals` (daily at 05:00 UTC, after `backfill_match_results`) queries finished matches, joins to `scout_signal_log`, and sets `outcome_correct` based on `matches.actual_outcome` vs. `scout_edge_signals.outcome`. Script: `scoutedge_intelligence/scoutedge_intelligence/scripts/settle_signals.py`.

### Dashboard UI Sketch

Page: `src/app/[locale]/dashboard/scout/page.tsx` (client component)

```
Scout Pass Dashboard
├── [Signals] [ROI History] [Alert Settings]   ← tab nav
│
├── Signals Tab
│   ├── GlassCard: last 10 signals, each row shows
│   │   match | outcome | edge% | severity badge | status (pending/won/lost)
│   └── "View all" links to paginated list
│
├── ROI History Tab
│   ├── Stats strip: Hit Rate | Avg Edge | Flat-Stake ROI | Total Signals
│   ├── Simple bar chart (recharts, already in node_modules?) of weekly ROI
│   └── Disclaimer: "Hypothetical 1-unit flat stake, informational only"
│
└── Alert Settings Tab
    ├── Telegram section: linked status + "Link Telegram" / "Unlink" button
    ├── Webhooks section: list of registered webhooks (URL + label + active toggle)
    └── "Add Webhook" form: URL input + label
```

Gate: if `useEntitlements().tier !== 'scout_pass'`, redirect to `/pricing?highlight=scout_pass`.

Components: reuse `GlassCard`, `Badge`, `useApi` hook — consistent with `src/app/[locale]/dashboard/api/page.tsx`.

---

## 9. Phasing

WC2026 starts June 11, 2026 — 23 days from today.

### Phase 1 — MVP (Weeks 1–3, ship by June 9)

| Item | Owner hint | Days |
|------|-----------|------|
| Migration `20260520000001_scout_pass_edge.sql` (5 new tables) | Backend | 1 |
| `requireScoutPass` auth helper (`src/lib/scout-pass/auth.ts`) | Backend | 0.5 |
| `/api/scout/webhooks` CRUD + `/api/scout/telegram/link` | Backend | 2 |
| `/api/scout/dispatch` (service-role, fan-out) | Backend | 1.5 |
| `/api/scout/signals` + `/api/scout/roi` | Backend | 1 |
| Telegram bot (`telegram_bot.py`, polling mode) | Python | 2 |
| `detect_edge_signals.py` script + GitHub Actions job | Python | 2 |
| `settle_signals.py` script + GitHub Actions job | Python | 1 |
| Scout Pass dashboard page (tabs: Signals + ROI + Settings) | Frontend | 3 |
| Odds API plan upgrade + quota monitoring | DevOps | 0.5 |
| QA + deploy | All | 2 |
| **Total** | | **~16 eng-days** |

### Phase 2 — V2 (During tournament, target July 1)

- In-play tactical signals: monitor `MatchIncidentPayload` from API-Football for red cards + key subs, re-run `TripleLayerEngine`, dispatch if model swing ≥ 8%
- Webhook retry UI: show delivery status in Alert Settings tab
- User-configurable edge threshold (slider in Alert Settings, updates `scout_alert_subscriptions.edge_threshold`)
- Signal severity tuning based on first 3 weeks of tournament data

### Phase 3 — V3 (Post-tournament, August+)

- Discord bot integration
- ROI export (CSV download)
- Multi-tournament historical comparison
- Backtesting against bookmaker closing line value (CLV)
- Webhook event filtering (user selects which signal types trigger their webhook)

---

## 10. Open Questions & Risks

1. **Odds API quota burn**: The current plan tier for `ODDS_API_KEY` is unknown. If it's already on Free (500 req/mo), the service is already over-consuming. Audit the current plan before adding two new cron jobs. **Action**: check the-odds-api.com dashboard for the existing key and upgrade to Standard immediately.

2. **Telegram bot hosting**: The bot runs in polling mode via a GitHub Actions job. GitHub Actions has a 6h timeout per job run, and polling bots need to be restarted. The job must run as a scheduled restarter (not a long-running process). Alternative: migrate to a persistent worker (Fly.io, Railway) for sub-second latency. The current infrastructure has no persistent server — this is a gap.

3. **Webhook fan-out latency in Vercel**: `/api/scout/dispatch` fans out to N webhooks serially. At 10 users with 3 webhooks each = 30 sequential HTTP calls. Vercel Fluid Compute has a 60s execution limit (Fluid, not serverless). This is fine for MVP scale but becomes a bottleneck at 100+ users. Plan: add a per-user concurrency cap (max 3 webhooks, already enforced) and set a 3s per-endpoint timeout. At 3s × 30 endpoints = 90s — will hit the limit. Mitigation: fan-out in parallel with `Promise.allSettled`, not sequential. This reduces wall time to ~3s for 30 endpoints. Revisit if Scout Pass subscriber count exceeds ~50 before V2.

4. **`value_bets` table DDL missing from migrations**: The `value_bets` table is used by `/api/v1/value-bets/route.ts` and referenced in RLS policies but has no tracked DDL migration. If it's ever recreated or schema-changed without a migration, the ROI system (which joins `scout_edge_signals` to `value_bets` data) breaks silently. **Action**: before shipping, write a `20260520000002_backfill_value_bets_ddl.sql` that creates the table `IF NOT EXISTS` with the known schema, to bring it under migration tracking.

5. **In-play signal latency**: API-Football match events (red cards, subs) have a 1–3 minute delay. If the detect_signals job runs every 5 min (during live windows), the worst-case latency for an in-play alert is ~8 minutes. For pre-match edges this doesn't matter, but in-play tactical signals (V2) may have limited value at 8+ minute latency. Assess whether Supabase Realtime Broadcast (which already has `MatchIncidentPayload` in `src/lib/realtime-channels.ts`) can be used as the trigger instead of polling.

6. **Legal / responsible gambling**: The Scout Pass pricing page and ROI dashboard present hypothetical returns ("what your signals would have returned"). This is informational, not real-money. However, displaying historical ROI figures — even hypothetical — may trigger advertising standards in some jurisdictions (UK ASA, etc.). **Action**: before launch, confirm with legal that the "informational only" disclaimer is sufficient. Add a disclaimer to the dashboard and any push notifications.

7. **Odds ID mapping**: `SportsbookClient.fetch_consensus` filters by The Odds API `event.id`, but the internal `matches.id` is a Supabase UUID. There is a `TODO` in `sportsbook.py` line 97–101 noting this resolution gap. The `detect_edge_signals` script will need to resolve the internal `match_id` to The Odds API event ID. A mapping table or `matches.source_match_id` field may be needed. **Action**: audit `matches.source_match_id` values to determine if they correspond to Odds API event IDs. If not, this is a blocking issue for live odds ingestion.

8. **Telegram link token storage**: the spec uses Upstash Redis (already used for API rate limiting via `UPSTASH_REDIS_REST_URL`). But the Python service connects to a separate Redis (`REDIS_URL` in `.env.example`). The link token flow goes through the Next.js API route (using Upstash) and the bot reads it from the Python service's Redis. These are different Redis instances. **Action**: decide on a single Redis for link tokens, or make the bot call the Next.js API to verify the token (simpler but adds a network hop).

---

## Files to Create

| File | Purpose |
|------|---------|
| `supabase/migrations/20260520000001_scout_pass_edge.sql` | 5 new tables + RLS policies |
| `supabase/migrations/20260520000002_backfill_value_bets_ddl.sql` | Bring `value_bets` under migration tracking |
| `src/lib/scout-pass/auth.ts` | `requireScoutPass(req)` helper |
| `src/app/api/scout/webhooks/route.ts` | GET + POST |
| `src/app/api/scout/webhooks/[id]/route.ts` | DELETE |
| `src/app/api/scout/telegram/link/route.ts` | POST — generate link token |
| `src/app/api/scout/telegram/route.ts` | DELETE — unlink |
| `src/app/api/scout/signals/route.ts` | GET |
| `src/app/api/scout/roi/route.ts` | GET |
| `src/app/api/scout/dispatch/route.ts` | POST (service-role) |
| `src/app/[locale]/dashboard/scout/page.tsx` | Scout Pass dashboard |
| `src/app/[locale]/dashboard/scout/SignalsTab.tsx` | Signals tab component |
| `src/app/[locale]/dashboard/scout/RoiTab.tsx` | ROI tab component |
| `src/app/[locale]/dashboard/scout/AlertSettingsTab.tsx` | Alert settings tab |
| `scoutedge_intelligence/scoutedge_intelligence/scripts/detect_edge_signals.py` | Signal detection cron |
| `scoutedge_intelligence/scoutedge_intelligence/scripts/settle_signals.py` | Outcome settlement cron |
| `scoutedge_intelligence/scoutedge_intelligence/bot/telegram_bot.py` | Telegram bot |
| `scoutedge_intelligence/scoutedge_intelligence/bot/__init__.py` | Module init |

## Files to Modify

| File | Change |
|------|--------|
| `.github/workflows/scoutedge_intelligence_cron.yml` | Add `detect_signals`, `settle_signals`, `telegram_bot` jobs |
| `scoutedge_intelligence/.env.example` | Add `TELEGRAM_BOT_TOKEN`, `SCOUTEDGE_DISPATCH_URL` |
| `.env.local.example` | Add `SCOUT_WEBHOOK_HMAC_PEPPER` |
| `src/middleware.ts` | Allow `/api/scout/dispatch` to bypass CSRF if needed |
