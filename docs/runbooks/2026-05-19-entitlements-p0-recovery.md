# P0 Recovery: v4 Paywall Tables Missing in Prod

**Date**: 2026-05-19
**Severity**: P0 (silent revenue loss potential)
**Status**: Phase 1 resolved · Phase 2 pending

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
- `sync_subscription_tier_on_entitlement_change` trigger
- RLS policies (`subscriptions_select_own`, `entitlements_select_own`)
- `user_profiles_tier_valid` CHECK constraint expanded from `{free, pro}` to `{free, match_pass, team_pass, tournament_pass, scout_pass, pro}`

### Post-fix smoke test

Service-role INSERT into `user_entitlements` succeeded; `valid_until` defaulted to `2026-07-25T23:59:59Z` via column default (no trigger involvement). Row deleted after test.

## Phase 2 (pending)

15 LOCAL_ONLY migrations remain unapplied. Categorize before pushing:

**Truly missing tables (apply directly via psql, single-file)**:
- `20260414_create_fan_cards.sql` → `user_fan_cards`, `user_earned_badges`
- `20260420_create_match_interactions.sql` → 7 comment/poll/presence tables
- `20260516000001_team_weekly_brief.sql` + `20260516000002_seed_team_weekly_brief.sql`

**Side-effects already present in prod (repair ledger only, do not re-apply)**:
- `20260414_expand_ai_content_types`
- `20260423_enable_rls_on_public_data_tables`
- `20260423_harden_public_write_policies` — WARNING: REVOKEs writes from `authenticated` on ~34 tables; verify no app code writes via user JWT before applying
- `20260423_set_security_invoker_on_team_views`
- `20260427_fix_user_profiles_rls`
- `20260505100001..04_wc2026_*` (4 files, tables already exist with data)
- `20260508000001_predictions_prediction_type` — ALTER ADD COLUMN; needs column-by-column comparison

Use `supabase migration repair --status applied <version>` for the ledger-only ones.

## Lessons

1. **Production migration state must be auditable** — when `supabase_migrations.schema_migrations.statements` is empty, the ledger lies about what's actually in prod. Tooling should reject empty statement bodies.
2. **Paywall code paths must fail loudly, not silently** — the Stripe webhook caught the PGRST205 error in its outer `try/catch`, logged it, and returned 500, which Stripe interprets as a retry signal. The user's payment succeeded but no entitlement was granted, and there was no operator alert. Filed follow-up: add explicit assertion + Sentry capture in `checkout.session.completed → pass_purchase` branch.
3. **Pre-launch audit checklist needed** — before product GA, run `scripts/audit-entitlements.mjs` (and a broader version covering every migration-defined table) against prod. The audit script was written reactively; should be part of pre-launch ritual.

## References

- Migration: [`supabase/migrations/20260421_create_entitlements.sql`](../../supabase/migrations/20260421_create_entitlements.sql)
- Audit script: [`scripts/audit-entitlements.mjs`](../../scripts/audit-entitlements.mjs) (separate MR `chore/add-entitlements-audit-script`)
- Legacy code removed: MR `chore/remove-legacy-subscription-types-mm`
