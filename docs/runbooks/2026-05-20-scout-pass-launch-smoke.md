# Scout Pass Edge MVP — Launch Smoke Checklist

**Date**: 2026-05-20
**Owner**: Jenny
**Trigger**: post-merge of Plan A repackaging + Scout Pass MVP (merge commit `4e7af93` on `migration-main`)

A 1-by-1 ops checklist to verify the $199 Scout Pass tier is operationally live, not just code-complete. Each step is independently runnable. Stop at the first ❌ — don't continue down the list with a broken upstream.

Pre-req: shell with `psql` (or Supabase SQL editor), `curl`, and `gh`/`glab` CLI authenticated.

---

## Phase 0 — Secrets & external services

### ☐ 0.1 Telegram bot registered

```sh
# Talk to @BotFather on Telegram in person. Save:
#   - Bot token        → TELEGRAM_BOT_TOKEN
#   - Bot username     → e.g. ScoutEdgeBot (no @)
```

**Expect**: a token starting with digits, then `:`, then a long string.

**Sanity check** the token works:

```sh
curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe" | jq .
# → { "ok": true, "result": { "username": "ScoutEdgeBot", ... } }
```

❌ If `ok: false` → token wrong, re-issue from @BotFather.

### ☐ 0.2 The Odds API plan upgraded Free → Standard

Go to https://the-odds-api.com/account/ and confirm plan is **Standard or above**. Free is 500 req/mo; detect cron at `*/30` × 30 days = 1440 calls = quota exhausted before tournament starts.

```sh
# Verify quota left
curl -s "https://api.the-odds-api.com/v4/sports?apiKey=${ODDS_API_KEY}" -i | \
  grep -iE "x-requests-remaining|x-requests-used"
```

**Expect**: `x-requests-remaining` ≥ 10000.

### ☐ 0.3 GitLab CI variables set

Go to **Project Settings → CI/CD → Variables**. Verify these 6 exist and are **Masked** (and **Protected** if your `migration-main` is a protected branch):

| Variable | New? | Source |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | NEW | from 0.1 |
| `UPSTASH_REDIS_REST_URL` | NEW | Upstash dashboard |
| `UPSTASH_REDIS_REST_TOKEN` | NEW | Upstash dashboard |
| `SUPABASE_URL` | maybe NEW | Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | maybe NEW | Supabase project settings |
| `NEXT_PUBLIC_APP_URL` | NEW | e.g. `https://kickoracle.com` |
| `DATABASE_URL` | already | (no change) |
| `ODDS_API_KEY` | already | (no change) |

### ☐ 0.4 Vercel env vars set

Go to Vercel project → Settings → Environment Variables. Same 4 server-side keys (`SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `TELEGRAM_BOT_TOKEN`) must be set for Production and Preview. `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` should be set (otherwise falls back to literal `ScoutEdgeBot`).

```sh
vercel env ls production | grep -E "TELEGRAM|UPSTASH|SERVICE_ROLE"
```

---

## Phase 1 — Database schema actually applied

### ☐ 1.1 Migration ran in prod

```sql
-- run in Supabase SQL editor against PROD
SELECT version FROM supabase_migrations.schema_migrations
WHERE version = '20260520000001';
```

**Expect**: 1 row.

❌ If empty → migration didn't ship. Run `supabase db push` against prod from a checkout of `migration-main`.

### ☐ 1.2 All 6 tables exist

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'scout_alert_subscriptions',
    'scout_webhooks',
    'scout_edge_signals',
    'scout_signal_log',
    'scout_webhook_delivery_log',
    'odds_captures'
  )
ORDER BY table_name;
```

**Expect**: 6 rows.

### ☐ 1.3 RLS enabled on all 6

```sql
SELECT relname, relrowsecurity
FROM pg_class
WHERE relname IN (
  'scout_alert_subscriptions','scout_webhooks','scout_edge_signals',
  'scout_signal_log','scout_webhook_delivery_log','odds_captures'
);
```

**Expect**: all 6 rows have `relrowsecurity = true`.

❌ If any false → RLS dropped silently; re-apply the `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` block from the migration.

---

## Phase 2 — Cron schedules wired up

### ☐ 2.1 GHA workflow file deployed

```sh
gh workflow list 2>/dev/null || glab ci list 2>&1 | grep scoutedge_intelligence
```

**Expect**: see `scoutedge_intelligence_cron` listed as Active.

### ☐ 2.2 Cron triggers visible

In GitLab → CI/CD → Schedules (or Pipelines, filter by `schedule:`). Three new jobs should be visible:

- `detect_edge_signals` — `*/30 * * * *`
- `settle_signals` — `0 * * * *`
- `telegram_bot` — `0 */5 * * *`

Or via API (if you've fixed the `glab` token):

```sh
glab ci schedule list 2>&1
```

### ☐ 2.3 First manual trigger of detect_edge_signals succeeds

Don't wait 30 min for the cron. Trigger manually:

```sh
gh workflow run scoutedge_intelligence_cron -f job=detect_edge_signals
# or via UI: Actions → scoutedge_intelligence_cron → Run workflow
```

Watch logs. **Expect** structured log ending with something like:

```
job_complete matches_processed=N signals_created=M dispatch_calls=K
```

❌ Common failures:
- `ModuleNotFoundError: python_telegram_bot` → `pyproject.toml` not synced; re-deploy
- `403 from /api/scout/dispatch` → `SUPABASE_SERVICE_ROLE_KEY` wrong
- `relation "scout_edge_signals" does not exist` → migration didn't run; back to 1.1

---

## Phase 3 — End-to-end signal pipeline

### ☐ 3.1 First signal row exists

```sql
SELECT id, match_id, outcome, edge_pct, severity, dispatched_at, created_at
FROM scout_edge_signals
ORDER BY created_at DESC
LIMIT 5;
```

**Expect**: ≥ 1 row. If 0 after 1 hour of detect cron, no qualifying edge currently — that's fine pre-tournament. To force a test:

```sql
-- Manually insert a fake signal to test dispatch (will trigger Telegram + webhooks)
INSERT INTO scout_edge_signals (
  match_id, signal_type, market, outcome,
  model_prob, bookmaker_prob, edge_pct, best_odds, best_bookmaker,
  severity, dedup_key
)
SELECT
  id, 'pre_match_edge', 'h2h', 'home',
  0.65, 0.55, 0.10, 1.82, 'pinnacle',
  'high', concat(id::text, ':home:', to_char(NOW(), 'YYYYMMDDHH24'))
FROM matches
ORDER BY kickoff_utc DESC
LIMIT 1
RETURNING id;
```

### ☐ 3.2 Dispatch endpoint accepts the signal

```sh
curl -X POST "${NEXT_PUBLIC_APP_URL}/api/scout/dispatch" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Content-Type: application/json" \
  -d "{\"signal_id\":\"<id-from-3.1>\"}" \
  -i | head -20
```

**Expect**: `HTTP/2 200` + body `{"status":"ok","data":{"telegram_sent":N,"webhook_attempts":M}}`.

❌ `401` → service role bearer wrong. `404` → signal_id wrong. `500` → check Vercel logs.

### ☐ 3.3 `dispatched_at` was set

```sql
SELECT dispatched_at FROM scout_edge_signals WHERE id = '<from-3.1>';
```

**Expect**: not null, equals dispatch time ± 1s.

---

## Phase 4 — Telegram channel works

### ☐ 4.1 Bot is responding to /start

DM `@ScoutEdgeBot` on Telegram from your own account:

```
/start
```

**Expect**: bot replies with intro + link instructions within 30s.

❌ Silence > 1 min → `telegram_bot` GHA job not running. Check Actions → scoutedge_intelligence_cron → telegram_bot most recent run.

### ☐ 4.2 Account linking works end-to-end

Manually as a test Scout Pass user:

```sh
# 1. Get a link token from the API
curl -X POST "${NEXT_PUBLIC_APP_URL}/api/scout/telegram/link" \
  -H "Authorization: Bearer <user-jwt>" | jq .
# → { "status": "ok", "data": { "token": "ABC234", "expires_in": 600, "bot_username": "ScoutEdgeBot" } }
```

In Telegram, send `/link ABC234` to the bot.

**Expect**: bot replies "Linked." within 5s.

Verify the row:

```sql
SELECT user_id, telegram_chat_id, created_at
FROM scout_alert_subscriptions
WHERE user_id = '<test-user-id>';
```

**Expect**: `telegram_chat_id` populated.

❌ Bot replies "Token expired or invalid" → check Upstash REST is reachable from the GHA runner; check token wasn't already used.

### ☐ 4.3 Signal arrives in Telegram DM

Re-run 3.1 + 3.2 with your linked test user holding a Scout Pass entitlement. Within 10s, you should receive the signal as a Telegram DM.

`scout_signal_log` row exists for the dispatch:

```sql
SELECT channel, captured_odds, created_at
FROM scout_signal_log
WHERE user_id = '<test-user-id>'
ORDER BY created_at DESC LIMIT 1;
```

**Expect**: channel = `telegram`, captured_odds matches signal.best_odds.

---

## Phase 5 — Webhook channel works

### ☐ 5.1 Register a test webhook

Use https://webhook.site or local `ngrok` to grab a public URL.

```sh
curl -X POST "${NEXT_PUBLIC_APP_URL}/api/scout/webhooks" \
  -H "Authorization: Bearer <user-jwt>" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://webhook.site/<your-id>","label":"smoke-test"}' | jq .
# → { "status":"ok", "data":{ ..., "hmac_secret":"<save this>" }, "meta":{"hmac_secret_shown_once":true} }
```

**Save the `hmac_secret`** — it's only returned once.

### ☐ 5.2 Dispatch hits the webhook with HMAC signature

Re-run 3.1 + 3.2. At webhook.site, you should see one POST within 5s, body matching the payload schema in spec §6.1, header `x-scout-signature: <hex>`.

Verify HMAC locally:

```sh
python3 -c "
import hmac, hashlib, json
body = '<paste raw body from webhook.site>'
secret = '<hmac_secret from 5.1>'
print(hmac.new(secret.encode(), body.encode(), hashlib.sha256).hexdigest())
"
# Compare to x-scout-signature header value — must match
```

### ☐ 5.3 Delivery log row exists

```sql
SELECT webhook_id, http_status, delivered, attempted_at
FROM scout_webhook_delivery_log
ORDER BY attempted_at DESC LIMIT 5;
```

**Expect**: row with http_status = 200, delivered = true.

---

## Phase 6 — Settlement

### ☐ 6.1 settle_signals only acts on finished matches

Run manually (or wait for hourly cron):

```sh
gh workflow run scoutedge_intelligence_cron -f job=settle_signals
```

Verify pre-condition — at least one finished match with an associated signal:

```sql
SELECT m.id, m.finished, m.actual_outcome,
       s.id AS signal_id, s.outcome,
       l.outcome_correct, l.settled_at
FROM matches m
JOIN scout_edge_signals s ON s.match_id = m.id
LEFT JOIN scout_signal_log l ON l.signal_id = s.id
WHERE m.finished = TRUE
ORDER BY m.kickoff_utc DESC
LIMIT 5;
```

**Expect**: after settle job runs, `outcome_correct` is boolean (not null), `settled_at` is recent. Unfinished matches stay null.

---

## Phase 7 — Frontend dashboard

### ☐ 7.1 Page loads for Scout Pass holders

As a logged-in user **with** `scout_pass` entitlement:

```
https://<NEXT_PUBLIC_APP_URL>/en/scout-pass
```

**Expect**: 3 tabs (Signals / ROI / Alert Settings). Signals tab shows the dispatch row from 3.2 / 5.2.

### ☐ 7.2 Upsell renders for non-Scout users

Same URL, logged in as a Tournament Pass holder:

**Expect**: upsell view with CTA → `/pricing`. Not the dashboard.

### ☐ 7.3 ROI tab shows real data after 6.1

After at least one signal settles (Phase 6), the ROI tab should show non-zero `total_signals` and a hit_rate (even if `0%` after 1 signal).

---

## Phase 8 — Compliance double-check

### ☐ 8.1 No 博彩 anywhere in shipped artifacts

```sh
grep -rn "博彩" messages src docs tests 2>/dev/null
# Expected: no output, exit 1
```

### ☐ 8.2 CLAUDE.md compliance rule reachable

```sh
grep -A 2 "Compliance terminology" CLAUDE.md | head -5
```

**Expect**: section header + first bullet visible.

---

## Phase 9 — Monitoring & rollback prep

### ☐ 9.1 Set up an alert on detect_edge_signals failure

GitLab → Project → Settings → Integrations → set up email/Slack notification on `notify-failure` workflow.

### ☐ 9.2 Have a kill switch ready

If signals start firing for matches that haven't even started or with bogus odds:

```sql
-- Disable all subscriptions instantly (no DELETE, just pause)
UPDATE scout_alert_subscriptions SET telegram_paused = TRUE;
UPDATE scout_webhooks SET is_active = FALSE;
```

Then disable the cron in GitLab → CI/CD → Schedules → Pause.

### ☐ 9.3 Rollback path documented

To rollback the migration if RLS proves wrong or schema needs to change:

```sql
BEGIN;
DROP TABLE IF EXISTS scout_webhook_delivery_log CASCADE;
DROP TABLE IF EXISTS scout_signal_log CASCADE;
DROP TABLE IF EXISTS scout_edge_signals CASCADE;
DROP TABLE IF EXISTS scout_webhooks CASCADE;
DROP TABLE IF EXISTS scout_alert_subscriptions CASCADE;
DROP TABLE IF EXISTS odds_captures CASCADE;
DROP FUNCTION IF EXISTS scout_alert_subs_set_updated_at();
COMMIT;
```

Roll forward the dashboard by reverting the merge commit `4e7af93` on `migration-main` (gives back the original pricing page, removes the route).

---

## Done criteria

All 8 phases ✓. Then:

1. Soft-launch: enable Scout Pass purchasing for ≤ 20 users (cohort flag or invite code)
2. Watch for 48h — verify signals fire correctly, no Vercel timeouts, no webhook 5xx spike
3. If clean, remove the cohort gate, update the marketing page CTA, **then** announce
