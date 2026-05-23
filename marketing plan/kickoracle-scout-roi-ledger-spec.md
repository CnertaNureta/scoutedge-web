# /scout/roi — Public ROI Ledger: Data Schema + Auto-Update Spec

**Page:** `https://kickoracle.com/en/scout/roi`
**Purpose:** Public, append-only, auditable ledger of every Scout Pass signal — wins, losses, voids, pushes — with cumulative ROI, calibration, and Brier score. The single most important credibility asset in the Scout Pass funnel; bettors will not pay $39 without seeing this work.
**Update SLA:** Settlement state written within 5 minutes of final whistle; visible on page within 60 seconds of write.
**Update flow at glance:** Fixture final → ingest result → settle signals → recompute aggregates → invalidate page cache → page reflects within 60s.

---

## 1. Data schema (PostgreSQL / Supabase)

Five tables. Designed for: append-only correctness, fast aggregate computation, audit-trail integrity, and a public-readable view that excludes internal-only fields.

### 1.1 `scout_signals` — the issued signal at creation time

Immutable after insert except for `last_revised_at` if the signal is voided.

```sql
CREATE TABLE scout_signals (
  signal_id            text PRIMARY KEY,                -- e.g. "wc26-r32-fra-mar-2026-06-30-1x2-morocco_win-issued-20260629T0814"
  fixture_id           text NOT NULL,                   -- references fixtures table
  competition          text NOT NULL,                   -- "wc26" for World Cup 2026
  round                text NOT NULL,                   -- "group_md1" | "group_md2" | "group_md3" | "r32" | "r16" | "qf" | "sf" | "third" | "final"
  kickoff_utc          timestamptz NOT NULL,
  market               text NOT NULL,                   -- "1x2" | "btts" | "over_under_2_5" | "first_half_goal" | "clean_sheet" | "asian_handicap_-0.5" | etc.
  selection            text NOT NULL,                   -- "morocco_win" | "yes" | "over" | etc.
  model_prob           numeric(5,4) NOT NULL,           -- 0.0000 to 1.0000
  consensus_prob       numeric(5,4) NOT NULL,           -- 0.0000 to 1.0000 — implied from consensus best-of-14 odds
  gap_pp               numeric(5,2) NOT NULL,           -- (model_prob - consensus_prob) * 100, signed
  best_price_decimal   numeric(7,3) NOT NULL,           -- e.g. 4.200
  best_book            text NOT NULL,                   -- 14 books enum: pinnacle | bet365 | etc.
  implied_ev_pct       numeric(6,2) NOT NULL,           -- ((model_prob * best_price_decimal) - 1) * 100
  signal_strength      text NOT NULL,                   -- "weak" (3-5pp) | "moderate" (5-8pp) | "strong" (8+pp)
  in_play              boolean NOT NULL DEFAULT false,
  in_play_event        text,                            -- null unless in_play=true; "red_card" | "penalty_awarded" | "first_goal" | etc.
  in_play_minute       int,                             -- null unless in_play=true
  issued_at_utc        timestamptz NOT NULL,
  expires_at_utc       timestamptz NOT NULL,            -- typically kickoff_utc - 15min for pre-match
  visibility           text NOT NULL,                   -- "free_channel" | "paid_only" | "paid_after_grace"; "paid_after_grace" releases to free after a delay
  ledger_visible       boolean NOT NULL DEFAULT true,   -- master flag for public ledger visibility
  notes                text,                            -- "voided due to lineup change" | "model revision" | etc.
  last_revised_at      timestamptz,                     -- only set if signal voided/revised
  created_at           timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_signals_kickoff ON scout_signals (kickoff_utc);
CREATE INDEX idx_signals_competition ON scout_signals (competition);
CREATE INDEX idx_signals_round ON scout_signals (round);
CREATE INDEX idx_signals_visibility ON scout_signals (visibility) WHERE ledger_visible = true;
```

### 1.2 `scout_signal_results` — the settlement state

One row per signal once the underlying fixture is settled. Append-only after first write (correction requires explicit audit-log entry, see §3.6).

```sql
CREATE TABLE scout_signal_results (
  signal_id            text PRIMARY KEY REFERENCES scout_signals(signal_id),
  fixture_id           text NOT NULL,
  status               text NOT NULL,                   -- "win" | "loss" | "void" | "push" | "half_win" | "half_loss"
  outcome_detail       jsonb NOT NULL,                  -- {"final_score": "2-1", "first_half_goal_minute": 23, ...}
  stake_units          numeric(5,2) NOT NULL DEFAULT 1.0,  -- always 1.0 unless ladder-staking is enabled
  returned_units       numeric(8,3) NOT NULL,           -- e.g. 4.200 for a 1u win at 4.20; 0 for loss; 1.0 for void
  profit_units         numeric(8,3) NOT NULL,           -- returned_units - stake_units (signed)
  settled_at_utc       timestamptz NOT NULL,
  settlement_source    text NOT NULL,                   -- "manual" | "auto_official_result" | "auto_sportradar" | etc.
  audit_notes          text,                            -- explanation for any non-obvious settlement
  created_at           timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_results_settled_at ON scout_signal_results (settled_at_utc);
```

### 1.3 `scout_ledger_aggregates` — pre-computed rolling stats

Recomputed after every settlement. Powers the page's headline numbers without re-running aggregates on each page load.

```sql
CREATE TABLE scout_ledger_aggregates (
  bucket_key           text PRIMARY KEY,                -- "all" | "competition:wc26" | "market:1x2" | "round:r32" | "rolling_30d" | "competition:wc26+market:1x2"
  bucket_type          text NOT NULL,                   -- "all" | "competition" | "market" | "round" | "rolling" | "compound"
  signals_count        int NOT NULL,
  wins                 int NOT NULL,
  losses               int NOT NULL,
  voids                int NOT NULL,
  pushes               int NOT NULL,
  hit_rate             numeric(6,4) NOT NULL,           -- wins / (wins + losses), excluding voids/pushes
  total_stake_units    numeric(10,3) NOT NULL,
  total_returned_units numeric(10,3) NOT NULL,
  cumulative_profit_u  numeric(10,3) NOT NULL,          -- total_returned_units - total_stake_units
  roi_pct              numeric(7,3) NOT NULL,           -- (cumulative_profit_u / total_stake_units) * 100
  brier_score          numeric(7,4),                    -- 0.0 to 1.0; lower is better
  calibration_error    numeric(7,4),                    -- mean absolute deviation between bucketed predicted and observed
  updated_at_utc       timestamptz NOT NULL DEFAULT now()
);

-- Plus a denormalized view for daily aggregation (for the page's chart)
CREATE TABLE scout_ledger_daily (
  day                  date NOT NULL,
  bucket_key           text NOT NULL,
  signals_count        int NOT NULL,
  cumulative_profit_u  numeric(10,3) NOT NULL,           -- end-of-day cumulative
  roi_pct              numeric(7,3) NOT NULL,
  PRIMARY KEY (day, bucket_key)
);

CREATE INDEX idx_daily_bucket ON scout_ledger_daily (bucket_key, day);
```

### 1.4 `scout_calibration_bins` — calibration plot data

For the calibration scatter on the ledger page. Recomputed alongside aggregates.

```sql
CREATE TABLE scout_calibration_bins (
  bin_id               text PRIMARY KEY,                -- "wc26:1x2:bucket_10" (10% probability bucket)
  scope                text NOT NULL,                   -- "wc26" | "wc26:1x2" | etc.
  probability_bucket   int NOT NULL,                    -- 0..9 (10% buckets) or 0..19 (5% buckets)
  bucket_lower         numeric(4,3) NOT NULL,
  bucket_upper         numeric(4,3) NOT NULL,
  signals_in_bucket    int NOT NULL,
  mean_predicted_prob  numeric(5,4) NOT NULL,
  observed_hit_rate    numeric(5,4) NOT NULL,
  updated_at_utc       timestamptz NOT NULL DEFAULT now()
);
```

### 1.5 `scout_ledger_audit_log` — every change to settled rows

Append-only. Any non-trivial correction must write here.

```sql
CREATE TABLE scout_ledger_audit_log (
  audit_id             bigserial PRIMARY KEY,
  signal_id            text NOT NULL,
  event_type           text NOT NULL,                   -- "void_after_settlement" | "settlement_correction" | "visibility_change"
  reason               text NOT NULL,                   -- human-readable explanation
  prior_state          jsonb,                           -- snapshot before the change
  new_state            jsonb,                           -- snapshot after the change
  changed_by           text NOT NULL,                   -- "system:auto" | "founder:manual" | etc.
  changed_at_utc       timestamptz NOT NULL DEFAULT now()
);
```

### 1.6 Public-read view (RLS-safe)

The public ledger page reads from this view, never the raw table. Excludes paid-only signal details until grace window passes.

```sql
CREATE VIEW public.scout_ledger_view AS
SELECT
  s.signal_id,
  s.fixture_id,
  s.competition,
  s.round,
  s.kickoff_utc,
  s.market,
  s.selection,
  s.model_prob,
  s.consensus_prob,
  s.gap_pp,
  s.best_price_decimal,
  s.best_book,
  s.implied_ev_pct,
  s.signal_strength,
  s.in_play,
  s.in_play_event,
  s.in_play_minute,
  s.issued_at_utc,
  r.status,
  r.profit_units,
  r.settled_at_utc,
  r.audit_notes
FROM scout_signals s
LEFT JOIN scout_signal_results r ON s.signal_id = r.signal_id
WHERE s.ledger_visible = true
  AND (
    -- Free-tier visibility: paid signals appear publicly after kickoff
    s.visibility = 'free_channel'
    OR (s.visibility = 'paid_after_grace' AND now() >= s.kickoff_utc)
    OR (s.visibility = 'paid_only' AND now() >= s.kickoff_utc + interval '24 hours')
  );

-- Anonymous access (read-only)
GRANT SELECT ON public.scout_ledger_view TO anon;
```

---

## 2. Auto-update flow (per fixture, end-to-end)

### 2.1 Triggers (in order)

```
   Fixture final whistle
            │
            ▼
[1] Result ingestion       (≤2 min after FT — Sportradar webhook or scheduled official-result scrape)
            │
            ▼
[2] Settle signals         (Postgres function settle_fixture_signals())
            │
            ▼
[3] Recompute aggregates   (Postgres function recompute_ledger_aggregates())
            │
            ▼
[4] Recompute calibration  (Postgres function recompute_calibration())
            │
            ▼
[5] Invalidate cache       (revalidate /scout/roi via Next.js on-demand revalidation)
            │
            ▼
[6] Post-match alerts      (signal-push: settled wins/losses to Telegram + webhook subscribers)
            │
            ▼
   Total elapsed: ≤5 min after final whistle (target SLA)
```

### 2.2 Settlement function

```sql
CREATE OR REPLACE FUNCTION settle_fixture_signals(p_fixture_id text)
RETURNS TABLE(signal_id text, status text) AS $$
DECLARE
  v_fixture       record;
  v_signal        record;
  v_status        text;
  v_returned_u    numeric;
BEGIN
  -- Load the final fixture state
  SELECT * INTO v_fixture FROM fixtures WHERE id = p_fixture_id;
  IF v_fixture IS NULL THEN
    RAISE EXCEPTION 'Fixture % not found', p_fixture_id;
  END IF;
  IF v_fixture.status NOT IN ('finished', 'awarded') THEN
    RAISE EXCEPTION 'Fixture % is not yet settleable (status=%)', p_fixture_id, v_fixture.status;
  END IF;

  -- For each signal on this fixture that isn't already settled
  FOR v_signal IN
    SELECT s.* FROM scout_signals s
    LEFT JOIN scout_signal_results r ON s.signal_id = r.signal_id
    WHERE s.fixture_id = p_fixture_id AND r.signal_id IS NULL AND s.ledger_visible = true
  LOOP
    -- Determine status by market type (deterministic per market)
    v_status := determine_signal_status(v_signal, v_fixture);
    v_returned_u := CASE
      WHEN v_status = 'win'        THEN v_signal.best_price_decimal
      WHEN v_status = 'loss'       THEN 0
      WHEN v_status = 'void'       THEN 1.0
      WHEN v_status = 'push'       THEN 1.0
      WHEN v_status = 'half_win'   THEN 1.0 + (v_signal.best_price_decimal - 1.0) / 2.0
      WHEN v_status = 'half_loss'  THEN 0.5
      ELSE 1.0
    END;

    INSERT INTO scout_signal_results (
      signal_id, fixture_id, status, outcome_detail,
      stake_units, returned_units, profit_units,
      settled_at_utc, settlement_source
    ) VALUES (
      v_signal.signal_id,
      p_fixture_id,
      v_status,
      jsonb_build_object(
        'final_score', v_fixture.final_score,
        'first_half_score', v_fixture.first_half_score,
        'red_cards', v_fixture.red_cards
      ),
      1.0,
      v_returned_u,
      v_returned_u - 1.0,
      now(),
      'auto_official_result'
    );

    RETURN QUERY SELECT v_signal.signal_id, v_status;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2.3 Aggregate recomputation

```sql
CREATE OR REPLACE FUNCTION recompute_ledger_aggregates()
RETURNS void AS $$
BEGIN
  -- Truncate and rebuild aggregates for the bucket set we publish
  TRUNCATE scout_ledger_aggregates;

  INSERT INTO scout_ledger_aggregates (
    bucket_key, bucket_type, signals_count, wins, losses, voids, pushes,
    hit_rate, total_stake_units, total_returned_units, cumulative_profit_u, roi_pct
  )
  -- "all" bucket
  SELECT
    'all', 'all',
    count(*),
    count(*) FILTER (WHERE r.status = 'win'),
    count(*) FILTER (WHERE r.status = 'loss'),
    count(*) FILTER (WHERE r.status = 'void'),
    count(*) FILTER (WHERE r.status = 'push'),
    CASE
      WHEN count(*) FILTER (WHERE r.status IN ('win','loss')) = 0 THEN 0
      ELSE count(*) FILTER (WHERE r.status = 'win')::numeric
           / count(*) FILTER (WHERE r.status IN ('win','loss'))
    END,
    sum(r.stake_units),
    sum(r.returned_units),
    sum(r.profit_units),
    CASE WHEN sum(r.stake_units) = 0 THEN 0
         ELSE (sum(r.profit_units) / sum(r.stake_units)) * 100 END
  FROM scout_signal_results r
  JOIN scout_signals s ON s.signal_id = r.signal_id
  WHERE s.ledger_visible = true;

  -- Per-competition, per-market, per-round buckets follow the same pattern
  -- (insert similar SELECTs with GROUP BY)
  -- Plus 30-day rolling bucket using WHERE r.settled_at_utc >= now() - interval '30 days'

  -- Recompute Brier and calibration in a separate function for clarity
  PERFORM recompute_brier_and_calibration();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2.4 Brier score + calibration

```sql
CREATE OR REPLACE FUNCTION recompute_brier_and_calibration()
RETURNS void AS $$
BEGIN
  -- Brier per bucket = mean((p - o)^2) where o is 1 for win, 0 for loss; voids excluded
  UPDATE scout_ledger_aggregates a
  SET brier_score = sub.brier
  FROM (
    SELECT
      'all'::text AS bucket_key,
      AVG(POWER(s.model_prob - (CASE r.status WHEN 'win' THEN 1 WHEN 'loss' THEN 0 END), 2)) AS brier
    FROM scout_signals s
    JOIN scout_signal_results r ON s.signal_id = r.signal_id
    WHERE r.status IN ('win', 'loss') AND s.ledger_visible = true
  ) sub
  WHERE a.bucket_key = sub.bucket_key;

  -- Calibration bins: 10 buckets of 10pp each
  TRUNCATE scout_calibration_bins;
  INSERT INTO scout_calibration_bins (bin_id, scope, probability_bucket, bucket_lower, bucket_upper, signals_in_bucket, mean_predicted_prob, observed_hit_rate)
  SELECT
    'all:bucket_' || bucket,
    'all',
    bucket,
    bucket * 0.1,
    (bucket + 1) * 0.1,
    count(*),
    avg(s.model_prob),
    avg(CASE r.status WHEN 'win' THEN 1.0 WHEN 'loss' THEN 0.0 END)
  FROM (
    SELECT s.signal_id, FLOOR(s.model_prob * 10)::int AS bucket
    FROM scout_signals s
    JOIN scout_signal_results r ON s.signal_id = r.signal_id
    WHERE r.status IN ('win', 'loss') AND s.ledger_visible = true
  ) bins
  JOIN scout_signals s USING (signal_id)
  JOIN scout_signal_results r USING (signal_id)
  GROUP BY bucket;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 2.5 Trigger to chain settlement → aggregate → cache invalidation

```sql
CREATE OR REPLACE FUNCTION after_signal_settled()
RETURNS trigger AS $$
BEGIN
  PERFORM recompute_ledger_aggregates();
  -- Notify Next.js to revalidate
  PERFORM pg_notify('scout_ledger_changed', NEW.signal_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_after_signal_settled
AFTER INSERT ON scout_signal_results
FOR EACH ROW EXECUTE FUNCTION after_signal_settled();
```

### 2.6 Next.js side — listen + revalidate

```typescript
// src/scripts/ledger-revalidator.ts
import { createClient } from '@supabase/supabase-js';

const sb = createClient(process.env.SB_URL!, process.env.SB_SERVICE_KEY!);

sb.channel('scout_ledger_changed')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'scout_signal_results' }, async () => {
    // Hit the on-demand revalidation endpoint
    await fetch('https://kickoracle.com/api/revalidate?path=/scout/roi&secret=' + process.env.REVALIDATE_SECRET);
    // Also revalidate /scout (which previews the ledger headline numbers)
    await fetch('https://kickoracle.com/api/revalidate?path=/scout&secret=' + process.env.REVALIDATE_SECRET);
  })
  .subscribe();
```

```typescript
// src/app/api/revalidate/route.ts
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret');
  const path = req.nextUrl.searchParams.get('path');
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!path) return NextResponse.json({ ok: false }, { status: 400 });
  revalidatePath(path);
  return NextResponse.json({ ok: true, revalidated: path });
}
```

---

## 3. Page display spec — what /scout/roi actually shows

### 3.1 Hero — single set of headline numbers
```
Cumulative ROI (since launch):    +12.4%
Signals issued:                    1,247
Hit rate (1X2 only):               58.3%
Brier score (1X2):                 0.207
Sample size (settled):             891
Calibration error (1X2):           0.024
Last settlement:                   18 min ago
```

### 3.2 Headline chart
Cumulative-profit curve over time, x-axis = settlement date, y-axis = cumulative profit (units). Single solid line, no decoration, no gradient. Note when a bad week happens — don't hide it.

### 3.3 Calibration plot
10-bucket scatter (10 dots for 0–10%, 10–20%, …, 90–100%). Predicted probability on x-axis; observed hit rate on y-axis. The 45° diagonal is the "perfectly calibrated" reference line. Bubble size = signals in bucket.

### 3.4 Filterable signal table
Most recent 50 signals by default, paginated. Filters: round, market, signal strength, status (win/loss/void/push), date range, competition. Columns: fixture, market, selection, model%, gap, best price, status, profit (u).

### 3.5 Download CSV
"Download full ledger as CSV" button — exports the public view. Anonymous-accessible.

### 3.6 Transparency footer
> Every signal in this ledger was issued in advance of the relevant fixture, at the model output and price shown. No signal has been retroactively added, removed, or edited after settlement except for void/correction events, which are themselves listed in the [audit log](/scout/roi/audit).

### 3.7 Audit log subpage `/scout/roi/audit`
Renders the `scout_ledger_audit_log` table. Every void, every correction, with reason and timestamp. Public.

---

## 4. Edge cases — settlement logic

| Scenario | Treatment |
|---|---|
| **Fixture postponed >24h** | Signal remains open; show "postponed" badge; settles when played |
| **Fixture cancelled** | Auto-void; ledger entry shows "void — fixture cancelled"; stake_units returned at 1.0 |
| **Walkover / awarded result** | Settle to the awarded result; audit_notes records the official ruling |
| **Lineup announcement contradicts model assumption** (e.g., star player out) | If announcement is ≥45min before kickoff, model can re-issue a revised signal; original signal is voided with `last_revised_at` set and audit log entry |
| **In-play signal issued after the eventual decisive event** | Settle normally; the in_play_event field records what triggered it |
| **Red card before 30 minutes** | No void rule applied — model uses red-card data; settlement is normal |
| **Match abandoned mid-game** | Treat per book rules: if no goal scored, BTTS = void; if abandoned after first goal, depends on market. Manually settled with audit_notes |
| **Settlement-source disagreement** (Sportradar vs official) | Default to official; if official isn't published within 2h, default to Sportradar with audit_notes; never auto-flip a settled state without an audit-log entry |

---

## 5. Update SLAs and monitoring

| SLA | Target | Alert threshold |
|---|---|---|
| Result ingestion (final whistle → DB write) | ≤2 min | ≥5 min |
| Settlement (DB write → all signals settled) | ≤30 s | ≥2 min |
| Aggregate recomputation | ≤15 s | ≥1 min |
| Cache invalidation → page reflects change | ≤60 s | ≥3 min |
| Total final-whistle → page-fresh | ≤5 min | ≥10 min |

Set up a Vercel cron or external uptime monitor that:
1. Reads `last_settlement_utc` from the public view
2. Compares to the most recent `fixtures.finished_at`
3. Alerts to founder Telegram if the gap exceeds 30 minutes during tournament window

---

## 6. What this spec deliberately doesn't do

- **No per-user staking ladders or bankroll management.** That's a feature for a later product; the ledger represents a 1-unit flat-stake baseline.
- **No closed-line value tracking** (yet). Track only the price-at-issue. CLV tracking is a logical next product; out of scope for the launch ledger.
- **No live odds-comparison chart on /scout/roi.** Live odds belong on /scout/edge, not the historical ledger page.
- **No leaderboard of paying users vs the model.** A great feature for a recurring product; out of scope for the WC 2026 sprint.

---

## 7. Pre-launch checklist (build sequence)

- [ ] Migrations for 5 tables + 1 view
- [ ] Seed: backfill last 30 days of qualifier signals if any exist (this seeds the headline Hit Rate the homepage and `/methodology` page reference)
- [ ] `settle_fixture_signals` function tested against 5 historical settled fixtures
- [ ] `recompute_ledger_aggregates` tested for correctness
- [ ] Brier / calibration functions cross-checked against a known dataset (spot-check 1–2 buckets manually)
- [ ] Next.js `/scout/roi` page renders all 7 display sections
- [ ] CSV download endpoint live
- [ ] Audit log subpage live
- [ ] `/api/revalidate` route wired with secret token
- [ ] PostgreSQL → Next.js notify channel listener deployed (server-side, not edge)
- [ ] Alerting on SLA breach configured
- [ ] One staging-mode end-to-end test: insert dummy signal → settle it → verify page updates within 60s
- [ ] Public RLS / view permissions audited — confirm anonymous reads only return the filtered set

---

## 8. Why this exists, said again clearly

Without a public, append-only, auditable ROI ledger that updates within minutes of each match end, Scout Pass is just another tipster site. With it, Scout Pass is the only AI football product in the market that publishes its mistakes in real time. That's the moat — and the entire reason the page must be technically right.
