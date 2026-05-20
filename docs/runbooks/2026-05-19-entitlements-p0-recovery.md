# P0 Recovery: v4 Paywall Tables Missing in Prod

**Date**: 2026-05-19 → 2026-05-20
**Severity**: P0 (silent revenue loss potential) + side-finding P1 (PII leak)
**Status**: Resolved — all 15 LOCAL_ONLY migrations reconciled

## Summary

The v4 paywall (`match_pass` / `team_pass` / `tournament_pass` / `scout_pass`) was non-functional in production because migration `20260421_create_entitlements.sql` had never been applied. The `user_entitlements` and `subscriptions` tables did not exist in `wc2026` prod, meaning every Stripe `checkout.session.completed` webhook for a pass purchase silently failed at the `INSERT INTO user_entitlements` step (`PGRST205: relation does not exist`).

User impact at time of discovery: **none confirmed** — `user_profiles` had only 3 rows (all `'free'`), product had not been generally released.

## Root cause

`supabase_migrations.schema_migrations` in prod recorded 17 of the 31 local migration files as applied, but the corresponding `statements` text array was empty for every row. Local migrations 20260414 onward (15 files including `20260421_create_entitlements`) were never pushed via `supabase db push`. The `wc2026` project schema was bootstrapped via a different path that the standard CLI workflow did not track.

## Detection

Read-only audit via service-role `supabase-js`:

```sh
node --env-file=.env.local scripts/audit-entitlements.mjs
```

Initial output:

```
❌ user_entitlements: PGRST205 Could not find the table 'public.user_entitlements'
❌ subscriptions:    PGRST205 Could not find the table 'public.subscriptions'
```

## Phase 1 fix (applied 2026-05-19)

Surgical: apply ONLY `20260421_create_entitlements.sql` via direct `psql`, skip the other 14 unapplied migrations to avoid unrelated ALTER risks.

```sh
# 1. Pre-flight (BEGIN; ... ROLLBACK;) — verify clean apply
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
BEGIN;
\i supabase/migrations/20260421_create_entitlements.sql
ROLLBACK;
SQL

# 2. Real apply
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 \
  -f supabase/migrations/20260421_create_entitlements.sql

# 3. Mark ledger
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
INSERT INTO supabase_migrations.schema_migrations (version, name, statements)
VALUES ('20260421_create_entitlements', 'create_entitlements', '{}')
ON CONFLICT (version) DO NOTHING;
SQL

# 4. Verify
node --env-file=.env.local scripts/audit-entitlements.mjs
```

### Objects created

- `subscriptions` table (legacy schema kept for future, currently unused)
- `user_entitlements` table — the actual v4 paywall storage
- 6 indexes (`idx_subscriptions_user/_status`, `idx_entitlements_user/_user_type/_scope/_checkout`)
- `compute_subscription_tier()` + `sync_subscription_tier` SECURITY DEFINER functions
- `entitlement_tier_sync` trigger
- RLS policies (`subscriptions_select_own`, `entitlements_select_own`)
- `user_profiles_tier_valid` CHECK constraint expanded from `{free, pro}` to `{free, match_pass, team_pass, tournament_pass, scout_pass, pro}`

### Post-fix smoke test

Service-role INSERT into `user_entitlements` succeeded; `valid_until` defaulted to `2026-07-25T23:59:59Z` via column default (no trigger involvement). Row deleted after test.

## Phase 2 Batch 1 — apply truly-missing tables (2026-05-19)

Applied 4 migrations via `psql -f`, same protocol as Phase 1 (dry-run → apply → ledger insert):

- `20260414_create_fan_cards.sql` → `user_fan_cards`, `user_earned_badges`
- `20260420_create_match_interactions.sql` → 7 tables (`match_comments`, `comment_likes`, `match_reactions`, `match_polls`, `poll_options`, `user_poll_votes`, `match_presence`) + `reaction_type` ENUM + `match_reaction_counts` view + `get_match_viewer_count(UUID)` helper
- `20260516000001_team_weekly_brief.sql` → `team_weekly_brief`
- `20260516000002_seed_team_weekly_brief.sql` → 12 seed rows (idempotent ON CONFLICT)

**Snag during Batch 1**: `20260420_create_match_interactions.sql` declared `match_id BIGINT REFERENCES matches(id)` on 4 tables + 1 function, but prod `matches.id` is UUID. Dry-run caught the FK type mismatch before apply. Fixed in MR `fix/match-interactions-uuid-fk` (5 instances, BIGINT → UUID), then resumed.

## Phase 2 Batch 2 — ledger repair + 1 security fix (2026-05-19)

Verified the 10 remaining LOCAL_ONLY migrations against prod (read-only via `psql` introspection of `pg_policies`, `information_schema.columns`, `pg_constraint`, `pg_class.reloptions`, `information_schema.table_privileges`). Verdicts:

| # | Migration | Verdict |
|---|---|---|
| 1 | `20260414_expand_ai_content_types` | ✅ ledger-only (CHECK constraint already has all 7 values) |
| 2 | `20260423_enable_rls_on_public_data_tables` | ✅ ledger-only (RLS + public_read on 22 tables already present) |
| 3 | `20260423_harden_public_write_policies` | ✅ ledger-only (zero anon/authenticated write grants, 17 legacy policies dropped) |
| 4 | `20260423_set_security_invoker_on_team_views` | ✅ ledger-only (4 views have `security_invoker=true`) |
| 5 | **`20260427_fix_user_profiles_rls`** | ❌ **NOT applied — live PII leak** (see below) |
| 6 | `20260505100001_wc2026_core` | ✅ ledger-only (all expected columns + new tables present) |
| 7 | `20260505100002_wc2026_predictions_audits` | ✅ ledger-only |
| 8 | `20260505100003_wc2026_ugc` | ✅ ledger-only |
| 9 | `20260505100004_wc2026_ab_experiments` | ✅ ledger-only |
| 10 | `20260508000001_predictions_prediction_type` | ✅ ledger-only (all 11 columns + idx present) |

Bulk ledger insert for the 9 ✅ rows landed via single `INSERT INTO supabase_migrations.schema_migrations ... ON CONFLICT DO NOTHING` statement.

### Side-finding: PII leak in `user_profiles`

`20260427_fix_user_profiles_rls.sql` had **never been applied** to prod. The original `user_profiles_select` policy still used `USING (true)`, meaning any holder of a valid `authenticated` JWT could `SELECT * FROM user_profiles` and read every user's `stripe_customer_id`. No `public_profiles` view existed for safe leaderboard reads.

Applied the migration directly via `psql -f`, then ledger-inserted. After:
- `user_profiles_select_own` policy: `USING (auth.uid() = id)` — own row only
- `user_profiles_insert` / `user_profiles_update`: `WITH CHECK (auth.uid() = id)`
- No DELETE policy → DELETE implicitly denied
- `public_profiles` view exposes only `(id, display_name, avatar_url, favorite_team_slug)` for anon/authenticated

Client-code audit: grepped `from('user_profiles')` across `src/` — all 10 hits are in `src/app/api/*/route.ts` (server-side routes using `service_role`, which bypasses RLS by design). Zero client-side reads. The RLS tightening does not break any code path.

## Final state (2026-05-20)

All 15 LOCAL_ONLY migrations are now reflected in `supabase_migrations.schema_migrations`:

- 6 applied for real (Phase 1: entitlements; Batch 1: fan_cards, match_interactions, team_weekly_brief, seed; Batch 2: fix_user_profiles_rls)
- 9 ledger-repaired (effects were already present from the ghost bootstrap)

`scripts/audit-entitlements.mjs` extended to cover all Phase 2 tables, the `match_reaction_counts` view, the `get_match_viewer_count(UUID)` RPC, and the `public_profiles` view; should be wired into CI / pre-launch checks.

## Lessons

1. **Production migration state must be auditable** — when `supabase_migrations.schema_migrations.statements` is empty, the ledger lies about what's actually in prod. Tooling should reject empty statement bodies, or at minimum surface the mismatch.
2. **Paywall code paths must fail loudly, not silently** — the Stripe webhook caught the PGRST205 error in its outer `try/catch`, logged it, and returned 500, which Stripe interprets as a retry signal. The user's payment succeeded but no entitlement was granted, and there was no operator alert. Filed follow-up: add explicit assertion + Sentry capture in `checkout.session.completed → pass_purchase` branch.
3. **Pre-launch audit checklist needed** — before product GA, run `scripts/audit-entitlements.mjs` against prod. The audit script was written reactively; should be part of pre-launch ritual.
4. **Verify migration types against live schema** — the BIGINT/UUID FK mismatch in `20260420_create_match_interactions.sql` was a latent bug that would have blocked every dev's local apply too. Migrations shipped in feature branches should be linted against the live schema (or at minimum dry-run against a recent prod snapshot) before merge.
5. **Read-only verification first, repair second** — the Batch 2 PII finding only surfaced because we verified each migration's effects before blindly running `migration repair --status applied`. The original CLI suggestion (`--status reverted` on the 17 ghost rows) would have caused even more damage.

## References

- Phase 1 migration: [`supabase/migrations/20260421_create_entitlements.sql`](../../supabase/migrations/20260421_create_entitlements.sql)
- Batch 1 BIGINT→UUID fix: MR `fix/match-interactions-uuid-fk` on [`supabase/migrations/20260420_create_match_interactions.sql`](../../supabase/migrations/20260420_create_match_interactions.sql)
- Batch 2 security fix: [`supabase/migrations/20260427_fix_user_profiles_rls.sql`](../../supabase/migrations/20260427_fix_user_profiles_rls.sql)
- Audit script: [`scripts/audit-entitlements.mjs`](../../scripts/audit-entitlements.mjs) (extended to cover all Phase 2 tables, `match_reaction_counts`, `get_match_viewer_count(UUID)`, and `public_profiles`)
- Legacy code removed: commit `2d2ecb4 chore(billing): remove legacy free/pro subscription model`
