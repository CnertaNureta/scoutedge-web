# Release: `migration-main` → `main` (2026-05)

**Cut date**: 2026-05-20
**Owner**: Jenny
**Base**: `origin/main`
**Target**: `origin/migration-main`
**Size**: 55 commits / 17 merged branches / 1,123 files

This is the first material release into `main` since the GitHub → GitLab cutover. It rolls up: the migration baseline itself, the Scout Pass paid-tier repackaging, two intelligence batches (Phase 2 + 3), the SEO sprint, conversion surfaces, daily/weekly content automation, full i18n translations, plus a compliance rule pass.

Treat this as **Day 1 of the GitLab → Vercel production pipeline**. After this merges, `main` becomes the source of truth and the next iteration cycle should be measured from here.

---

## TL;DR — what's actually new in production

1. **Scout Pass paid tier** ($199 Season Pass + tiered add-ons) is wired end-to-end: dashboard, edge engine, Telegram bot, ROI tracking, webhooks. Soft-launch behind a cohort flag per `2026-05-20-scout-pass-launch-smoke.md`.
2. **Daily AI briefing** auto-publishes at 05:00 UTC via GH Action. Weekly Press Box Brief auto-publishes Sunday.
3. **SEO**: sitemap expanded 1.5k → 54k+ URLs across 19 locales, FAQ/Speakable/SoftwareApplication/SportsEvent JSON-LD on hubs, news-sitemap for Google News eligibility, 9 long-tail programmatic pages, locale-aware OG.
4. **i18n**: full FAQ + meta description coverage across all 18 non-English locales (was English-only).
5. **Conversion surfaces**: exit-intent newsletter popup, push-notification opt-in banner.
6. **Intelligence**: T6 model-edge overrides for top-12 teams, P8 social data expanded 10 → 30+ players, MatchAiPanel wired into `/predict`, DuelCard mounted on `/leaderboard`.
7. **Compliance**: "博彩"禁词 codified in CLAUDE.md + replaced in zh.json (`盘口` is the sanctioned replacement).

---

## Highlights by area

### Scout Pass — paid-tier MVP

| Commit | Surface |
|---|---|
| `663a5e9` | Season Pass + Scout Pass repackaging (Plan ABCD) |
| `d0c7fe4` | Scout Pass positioned for serious bettors (Plan A) |
| `65b4a59` | Supabase migration: `scout_edge_signals`, `scout_webhooks`, `scout_signal_log`, `scout_webhook_delivery_log`, `scout_alert_subscriptions`, `odds_captures` |
| `750d176` | Backend API routes + auth helper |
| `588917b` | Dashboard page: Signals / ROI / Alert Settings tabs |
| `a94c6f3` | Telegram bot + edge detection + GHA crons (Python) |
| `2a75bf8` | Hardened signal dispatch retries |
| `2d2ecb4` | Removed legacy free/pro subscription model |
| `6627b91` | Scheduled `pricing_migration_v2` job |
| `9dc198c` | `scripts/entitlements-audit.{sh,sql}` |
| `1cbab03`, `aed2488` | Entitlement migration runbooks |

**Operational gate**: do NOT flip the public CTA until phases 0–8 of [scout-pass-launch-smoke.md](./2026-05-20-scout-pass-launch-smoke.md) all pass on a 20-user cohort over 48 hours.

### Content automation

| Commit | What |
|---|---|
| `7867c33` | `scripts/generate-daily-briefing.mjs` + `.github/workflows/daily-briefing.yml` (05:00 UTC) |
| `26b5ad4` | Hardened briefing prompt + frontmatter validation |
| `747b33c` | GitLab CI parallel schedule entry |
| `a0c56cb` | Weekly Press Box Brief scheduled (Sunday) |
| `6f5a5f6` | Weekly brief uses current ISO week |

**Required secret**: `ANTHROPIC_API_KEY` already in GitLab CI + GitHub Actions. No new secrets to provision.

### SEO

| Commit | What |
|---|---|
| `94a6c04` | `generateMetadata` flows locale through `buildOGMeta` for cities/share/volunteer |
| `7556e6f` | `/blog/world-cup-2026-format-explained` long-tail post (targets "how does world cup 2026 work" ≈ 20k/mo) |

This release also carries the cumulative SEO sprint already detailed in `.claude/plans/seo-fix-progress.md` — sitemap 54k URLs, 9 long-tail `/world-cup-2026/*` pages, news-sitemap with NewsArticle JSON-LD, programmatic meta descriptions, FAQ + Speakable schema, internal-link injection.

**Action post-deploy**: resubmit `https://kickoracle.com/sitemap.xml` and `https://kickoracle.com/news-sitemap.xml` in GSC.

### Conversion surfaces

| Commit | What |
|---|---|
| `cb47abd` | `ExitIntentPopup.tsx` (mouseleave / 45s idle / 300px scroll-up, 7-day cooldown, suppressed if already subscribed) + `PushOptInBanner.tsx` (25s engagement gate, 14-day cooldown) |
| `eabe749` | Keep popup dismiss + push errors visible (UX follow-up) |

Mounted via `ClientRuntimeWidgets` after idle gate so they don't block FCP.

### Phase 2 + Phase 3 intelligence

Merged branches: `feat/phase2-batch1`, `feat/phase3-batch1`, `feat/phase3-batch2`, `feat/t6-model-edge-overrides`, `feat/p8-player-social-expansion`.

Notable individual commits:
- `0bf3966 feat(t6): curated model-edge overrides for top-12 teams`
- `c2e35b3 feat(p8): expand PLAYER_SOCIAL_DATA from 10 → 30+ players`
- `fc0ef98 feat(predict): wire MatchAiPanel into /predict`
- `7369882 feat(leaderboard): mount DuelCard via DuelPanel`

Test additions: BracketFork, DuelCard, DivergenceCard interaction tests.

### i18n

| Commit | What |
|---|---|
| `44e273b` | FAQ content translated across 18 non-English locales (was EN-only) |
| `330271b` | Replace `博彩` with `盘口` in market-vs-model subtitle |
| `f705274` | Codify compliance terminology rule in CLAUDE.md |

After merge, the entire 19-locale FAQ matrix is real translations, not English fallbacks. Two locales still have flagged review TODOs (see `docs/marketing/i18n-review-queue.md` if present, else expect ad-hoc reports).

### Tests + DX

- `8d0c0af test(e2e): replace networkidle waits with deterministic signals` — addresses the Unsplash networkidle flakes from prior runbook
- BracketFork / DuelCard / DivergenceCard interaction coverage
- `13d6941 fix(live-cache): restore teamDetails wiped by WIP snapshot`

### Migration baseline

| Commit | What |
|---|---|
| `6bedfa7` | Migration baseline: ScoutEdge source tree at GitHub → GitLab cutover |
| `bc0b16f` | Verify GitLab → Vercel auto-deploy pipeline |
| `0c4bd8f` | Post-migration housekeeping |
| —      | `.gitlab-ci.yml` introduced; CI/CD now lives in GitLab |

---

## Breaking changes

### Removed: legacy `free` / `pro` subscription model (`2d2ecb4`)

Replaced by the Plan ABCD packaging (Season Pass, Scout Pass, Team Pass, Tournament Pass). Any code, runbook, or dashboard query referencing the literal strings `'free'` or `'pro'` as entitlement tiers will need to migrate to the new enum. The compatibility shim was intentionally NOT kept — a clean cut, with a backfill migration covering historical accounts.

**Audit before deploy**:
```sh
bash scripts/entitlements-audit.sh
# Should produce zero rows in the "missing-migration" cohort.
```

### Compliance terminology — "博彩" forbidden

User-visible Chinese surfaces (`messages/zh.json`, components, marketing pages, email templates) must not contain `博彩`. `盘口` is the sanctioned replacement; `庄家赔率`, `Edge`, `ROI`, `signal push`, `serious bettors`, `tipsters` remain explicitly allowed.

**Audit before deploy**:
```sh
grep -rn "博彩" messages src docs tests | grep -v docs/runbooks/2026-05-20-scout-pass-launch-smoke.md
# Should return zero rows (the runbook is the only allowed mention — it
# *is* the compliance checker).
```

---

## Migrations to run

Order matters. Run in dev / staging first, confirm RLS, then prod.

```text
supabase/migrations/20260326000000_create_update_updated_at_function.sql
supabase/migrations/20260327_create_affiliate_clicks.sql
supabase/migrations/20260327_create_newsletter_subscribers.sql
supabase/migrations/20260327_create_push_subscriptions.sql
supabase/migrations/20260331000000_create_core_football_schema.sql
supabase/migrations/20260331_create_api_football_ingest_tables.sql
supabase/migrations/20260331_create_team_layer1_tables.sql
supabase/migrations/20260402_create_narratives_pipeline.sql
supabase/migrations/20260403_create_signals_player_intel.sql
supabase/migrations/20260403_reconcile_team_layer1_schema.sql
... [+Scout Pass migration 65b4a59]
```

Run with `supabase db push` (the standard pipeline) or apply per-file with `psql`. See `2026-05-20-scout-pass-launch-smoke.md` §2 for the Scout-Pass-specific row.

---

## Cron schedules now active

| Schedule | Source | Cadence |
|---|---|---|
| `daily-briefing` (GH Action) | `.github/workflows/daily-briefing.yml` | 05:00 UTC daily |
| `weekly-brief` (GH Action) | `.github/workflows/weekly-brief.yml` | Sundays 23:00 UTC |
| `pricing_migration_v2` | GitLab CI scheduled job | Per `migration-main` job entry |
| `poly_snapshot` | `scoutedge_intelligence_cron.yml` | Hourly |
| `attribution` | Same | Every 30 min |
| `precompute` | Same | Every 6 h |
| `weekly_report` | Same | Sunday 23:00 UTC |
| `backfill_results` | Same | Daily 03:00 UTC |
| `seed_elo` | Same | Daily 04:00 UTC |
| Scout-Pass edge cron | Scout Pass repack (`a94c6f3`) | Every 30 min (Odds API rate-limited) |

**Verify before declaring done**: GitHub Actions tab shows last 3 runs of `daily-briefing` and `weekly-brief` as green. GitLab CI/CD → Schedules shows all entries unpaused.

---

## Required environment / secret verification

These must exist in **both** GitLab CI/CD Variables and Vercel Project Settings → Environment Variables before deploy:

| Name | New this release? | Used by |
|---|---|---|
| `ANTHROPIC_API_KEY` | existing | Daily/weekly briefing, signal narratives |
| `DATABASE_URL` | existing | Migrations, intelligence cron |
| `ODDS_API_KEY` | existing — confirm plan ≥ Standard | Scout Pass edge engine |
| `API_FOOTBALL_KEY` | existing | Match ingest |
| `TELEGRAM_BOT_TOKEN` | **NEW** | Scout Pass alerts |
| `TELEGRAM_WEBHOOK_SECRET` | **NEW** | Telegram → Supabase signal handoff |
| `SCOUT_WEBHOOK_SIGNING_SECRET` | **NEW** | Outbound webhook HMAC |
| `STRIPE_SECRET_KEY` | confirm if Scout Pass billing live | Subscription enforcement |
| `STRIPE_WEBHOOK_SECRET` | confirm | Subscription lifecycle |

---

## Pre-deploy gates (do not skip)

1. ☐ `npm ci && npm run build` clean on the merge candidate
2. ☐ `npx tsc --noEmit` clean
3. ☐ `npx vitest run` — expect 599+ tests pass
4. ☐ Playwright smoke against staging URL — 17 smoke pass minimum (auth / live-data preexisting failures noted)
5. ☐ `bash scripts/verify.sh` exit 0
6. ☐ Run the two audit greps above (entitlements + 博彩) — both zero rows
7. ☐ Confirm all 3 NEW secrets land in Vercel + GitLab CI/CD Variables
8. ☐ Vercel preview deploy of `migration-main` HEAD reachable and renders `/`, `/predict`, `/scout-pass` (or the gated equivalent)

---

## Deploy steps

```sh
# Locally
git fetch origin
git switch main
git merge --ff-only origin/main         # ensure local tracks remote
git merge --no-ff origin/migration-main \
  -m "Release 2026-05: migration baseline + Scout Pass MVP"

# Verify the merge commit looks sane
git log --oneline -1

# Push — Vercel auto-deploys main to production
git push origin main
```

After Vercel signals green:

1. Run migrations in staging (Supabase CLI or SQL editor) → verify RLS → run in prod.
2. Walk through `2026-05-20-scout-pass-launch-smoke.md` phases 0–8 against prod.
3. Soft-launch Scout Pass to ≤ 20 cohort users.
4. Resubmit sitemap + news-sitemap in GSC.

---

## Rollback path

If `main` is broken post-merge:

```sh
# Revert the merge commit (preserves history, leaves migration-main intact)
git revert -m 1 <merge-commit-sha> -m "Revert release 2026-05 — see incident"
git push origin main
```

For partial rollback of just Scout Pass without losing the rest, revert merge commit `4e7af93` alone via cherry-revert onto `main`.

For DB rollback: see SQL block in `2026-05-20-scout-pass-launch-smoke.md` §9.3.

---

## Post-deploy actions (assigned)

| When | Action | Owner |
|---|---|---|
| Within 1 h | Resubmit `sitemap.xml` + `news-sitemap.xml` in GSC | Jenny |
| Within 1 h | Verify cron schedules green (daily-briefing first fires next 05:00 UTC) | Jenny |
| Within 24 h | Walk through smoke checklist 0–8 in prod | Jenny |
| Within 48 h | Open Scout Pass to 20-user cohort, monitor signals + webhook 5xx | Jenny |
| Within 72 h | Confirm zero "博彩" hits via grep on shipped artifacts | Jenny |
| Within 1 wk | Resume marketing drafts execution (`docs/marketing/drafts/README.md` execution order) | Jenny |
| Within 1 wk | Pivot from `migration-main` working tree to `main`-based feature branches | Jenny |

---

## Out of scope (deliberately not in this release)

- Phase 3 ML pipeline migration to `scoutedge_intelligence/synthesis/engine` (still rules-based)
- TikTok / Reels actual filming (operational, not a code deploy)
- Otterly / Peec.ai instrumentation (waiting on signup + snippet)
- GA4 direct measurement-ID wiring (waiting on `NEXT_PUBLIC_GA4_ID`)
- Pro tier paywall removal — Plan ABCD is the answer, but the migration of historical Pro users is on a separate burn-down

---

*Release notes are immutable once `main` advances past this point. Amendments go in a follow-up incident doc, not this file.*
