# 2026-07-26 Pricing v2 Cutover

**Date**: 2026-07-26 00:00:00 UTC  
**Severity window**: P1 watch (revenue path changes)  
**Status**: Pre-execution  
**Owner on-call**: See rotating oncall doc in Notion

---

## Summary

The pricing page switches from the **Tournament Pass ladder** to the **Season Pass ladder** at midnight UTC on 2026-07-26 — the day after the 2026 World Cup final. This is a fully automated date gate (`PRICING_V2_ACTIVATION` in `src/lib/pricing-config.ts`). No code deploy is required for the flip itself provided the CDN cache situation is handled (see T-24h).

The three-card layout is identical before and after — only Card 1 swaps:

| Before 2026-07-26 | From 2026-07-26 |
|---|---|
| Tournament Pass ($39.99 one-time) | Season Pass ($17.99/mo · $149/yr) |
| Scout Pass Solo | Scout Pass Solo |
| Scout Pass for Teams | Scout Pass for Teams |

**Key constraint**: `tournament_pass.enabledUntil = '2026-07-26T00:00:00Z'`. From that moment, `isSkuActive()` returns `false` for the Tournament Pass. Rollback restores the page layout but does NOT re-enable purchases without also bumping `enabledUntil` (see Rollback Path).

---

## T-7 days (week of 2026-07-19)

### Readiness audit

Run the readiness script from a machine with prod credentials:

```sh
node --env-file=.env.local scripts/pricing-v2-readiness.mjs
```

Review the output section by section:

1. **§ 2. Stripe Price IDs** — all 10 env vars must show `✓ … ACTIVE`. If any show `✗ NOT SET` or `INACTIVE`, that is a blocker.
2. **§ 3. Migration coupon** — `STRIPE_SEASON_ANNUAL_30PCT_COUPON_ID` must resolve as valid. If not set, no coupon will be issued to Tournament holders on `--apply`.
3. **§ 4. Schema state** — all three checks must pass: `user_entitlements v2 columns`, `entitlement_seats table`, `migration_offers table`. Any failure is a blocker. If these tables are missing, file an incident and apply the relevant migrations before proceeding (follow the same protocol as the 2026-05-19 P0 runbook).
4. **§ 5. Cohort sizing** — note the Tournament Pass holder count. This is the number of Stripe Promotion Codes that will be issued. If the count is suspiciously high (> 10k), cross-check against Stripe Dashboard before applying.

Exit code 0 = ready. Exit code 1 = blockers present — do not proceed.

### Stripe Dashboard audit

Log into the Stripe Dashboard and confirm **all 8 v2 subscription SKU price IDs** exist and are active:

| SKU | Env var |
|---|---|
| Season Pass monthly | `STRIPE_SEASON_PASS_MONTHLY_PRICE_ID` |
| Season Pass annual | `STRIPE_SEASON_PASS_ANNUAL_PRICE_ID` |
| Scout Solo monthly | `STRIPE_SCOUT_PASS_SOLO_MONTHLY_PRICE_ID` |
| Scout Solo annual | `STRIPE_SCOUT_PASS_SOLO_ANNUAL_PRICE_ID` |
| Scout Studio monthly | `STRIPE_SCOUT_PASS_STUDIO_MONTHLY_PRICE_ID` |
| Scout Studio annual | `STRIPE_SCOUT_PASS_STUDIO_ANNUAL_PRICE_ID` |
| Scout Syndicate monthly | `STRIPE_SCOUT_PASS_SYNDICATE_MONTHLY_PRICE_ID` |
| Scout Syndicate annual | `STRIPE_SCOUT_PASS_SYNDICATE_ANNUAL_PRICE_ID` |

The readiness script checks these programmatically but confirm manually in the Dashboard to catch any case where the env var points to the wrong live/test mode key.

### P0 leak fix gate

Confirm that teammate D's two audit fixes are merged and deployed to production:

- The `isSkuActive()` gate on `/api/checkout/upgrade` — rejects Tournament Pass as a target SKU after `enabledUntil`.
- The `isSkuActive()` gate on `/api/checkout/upgrade-quote` — same.

Verify by grepping:

```sh
grep -n "isSkuActive" src/app/api/checkout/upgrade/route.ts src/app/api/checkout/upgrade-quote/route.ts
```

Both files must call `isSkuActive()` and return an appropriate error if the SKU is inactive. **If either check is missing, BLOCK the cutover until the fix is merged.**

### Tournament Pass cohort inventory

The readiness script sizes the cohorts. Cross-reference the script output with a manual Supabase query to confirm:

```sql
SELECT
  entitlement_type,
  COUNT(*) AS count,
  MIN(valid_until) AS soonest_expiry,
  MAX(valid_until) AS latest_expiry
FROM user_entitlements
WHERE
  entitlement_type = 'tournament_pass'
  AND valid_until > NOW()
GROUP BY entitlement_type;
```

Segment by `valid_until` relative to 2026-07-26 to identify cohorts for migration email targeting (see next step).

### Draft migration emails

Prepare (but do not send yet) emails for each buyer cohort. Keep email copy in the separate copy document — do not write it here. The cohorts, per product strategy:

- **Cohort A**: Tournament Pass expired before 2026-05-26 — no action.
- **Cohort B**: Tournament Pass expires 2026-05-26 → 2026-07-25 — standard tournament lifecycle, no migration needed, pass expires before the cutover.
- **Cohort C**: Tournament Pass active on 2026-07-26 (purchased 2026-05-26 → 2026-07-25, valid 60 days) — these buyers still have time left; send "WC's done, here's your Season Pass migration offer" email at T+1h.
- **Cohort D**: Any Tournament Pass with `valid_until > 2026-09-24` (edge case / manual grants) — flag for manual review.

---

## T-24h (2026-07-25)

### Staging dry-run

Deploy to a Vercel preview environment with the season ladder forced:

```sh
# Using Vercel CLI
NEXT_PUBLIC_PRICING_LADDER=season vercel deploy --target preview

# Or if using repo-native preview (check package.json / .github/workflows):
# Trigger the preview-env workflow with NEXT_PUBLIC_PRICING_LADDER=season
# set via a Vercel environment variable override.
```

Confirm the preview URL from the CLI or Vercel Dashboard output.

### Full Playwright suite against staging

```sh
PLAYWRIGHT_BASE_URL=https://<preview-url>.vercel.app npx playwright test \
  tests/e2e/pricing-cutover.spec.ts \
  tests/e2e/pricing-ladder.spec.ts \
  tests/e2e/pricing.spec.ts \
  tests/e2e/subscription-checkout.spec.ts
```

All tests must pass. Pay particular attention to:
- Section B tests (season layout renders correctly).
- Section D tests (seat picker shows syndicate pricing at 10 seats).
- `subscription-checkout.spec.ts` — Season Pass annual CTA posts `sku=season_pass_annual`.

If any test fails, investigate and fix before T-0. Do not proceed with a failing suite.

### Rendering mode and CDN caching strategy

The `/en/pricing` page is a **Server Component** with **no caching directives** defined (`src/app/[locale]/pricing/page.tsx`, line 37). This means it defaults to Next.js `'auto'` mode, which statically pre-renders the page at build time and caches it indefinitely (until manual revalidation). The critical issue: `PricingTiers.tsx` (line 39, `'use client'`) reads the date-based ladder state at SSR time and bakes it into the initial HTML. When `PRICING_V2_ACTIVATION` flips at 2026-07-26 00:00 UTC, the cached HTML from before cutover will continue to render the Tournament Pass until the page cache is cleared.

**Recommended action**: Deploy with `export const revalidate = 60` added to `src/app/[locale]/pricing/page.tsx` at T-12h (by 2026-07-25 12:00 UTC). This forces ISR with a 60-second revalidation window, ensuring that any request after T-0 will trigger a fresh render within 60 seconds. At T+6h (2026-07-26 06:00 UTC), revert the directive back to its original state (no export statement, allowing default static caching to resume). This approach requires no CDN purge API calls and is safer than temporarily forcing dynamic rendering, which would increase server load during the cutover window.

### Pre-cutover screenshot

Capture a full-page screenshot of the live pricing page for post-mortem reference:

```sh
node -e "
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('https://your-production-domain.com/en/pricing');
  await p.waitForLoadState('networkidle');
  await p.screenshot({ path: 'artifacts/pricing-pre-cutover-$(date +%Y%m%d-%H%M%S).png', fullPage: true });
  await b.close();
})();
"
```

Save to `artifacts/` — retained per the 90-day artifact policy.

---

## T-0 (2026-07-26 00:00:00 UTC)

### Automatic flip

The `pricingLadder()` date gate in `src/lib/pricing-config.ts` flips automatically:

```ts
return now < PRICING_V2_ACTIVATION ? 'tournament' : 'season'
```

**No manual code deploy is required**, provided:
- No `NEXT_PUBLIC_PRICING_LADDER` env override is set to `tournament` (would block the flip).
- CDN cache situation is handled (see T-24h).

### Monitor: 410 / checkout errors

Watch the application logs and Stripe Dashboard for any `tournament_pass` checkout attempts post-cutover:

```sh
# Application logs — look for isSkuActive rejections
grep "isSkuActive\|tournament_pass\|SKU not active" /var/log/app.log

# Or if using a log aggregator (e.g. Datadog / Axiom):
# filter: event contains "tournament_pass" AND status >= 400
```

A small burst of 410/400 responses at T+0 is expected as in-flight sessions close. **Sustained activity (> 10 requests/minute) after T+5min means UI is still showing buyable Tournament Pass CTAs somewhere.** Pull the thread — check for any page or component still rendering `pricing-cta-tournament` as a non-signup button.

Watch Stripe for failed Tournament Pass checkouts:
- Dashboard > Developers > Events > filter `payment_intent.payment_failed` with metadata `sku=tournament_pass`
- Expected count post-cutover: 0. Any nonzero count means a purchase path was not gated correctly.

### Smoke test (live production)

Within 15 minutes of T-0, manually smoke-test the live pricing page in three browsers with cache cleared:

| Browser | Steps |
|---|---|
| Chrome | Hard refresh (Shift+Reload) → pricing page → confirm Season Pass card visible, Tournament Pass absent |
| Safari | Open in private window → pricing page → same checks |
| Firefox | Open in private window → pricing page → same checks |

For each, verify:
1. Season Pass card is the first card.
2. Billing toggle switches Season Pass between $17.99/mo and $149/yr.
3. Scout Solo card shows $349 (annual default).
4. Seat picker is functional (3 seats → $849, 10 seats → $2390).
5. Match Pass chip is visible.
6. Enterprise CTA link present.

---

## T+1h (2026-07-26 01:00 UTC)

### Cohort C migration email

Pull Cohort C (Tournament Pass holders still active post-cutover):

```sql
SELECT user_id, valid_until, amount_paid_cents
FROM user_entitlements
WHERE
  entitlement_type = 'tournament_pass'
  AND valid_until > '2026-07-26T00:00:00Z'
ORDER BY valid_until DESC;
```

Send the "WC's done, here's your Season Pass migration offer" email via the marketing platform. The promotion code for each user is in `migration_offers` — query by `offer_type = 'tournament_to_season_30pct'` and `user_id`.

### Run migration script (dry-run first)

```sh
node --env-file=.env.local scripts/migrate-pricing-v2.mjs --dry-run
```

Review the output. Confirm it shows:
- Correct number of Tournament Pass holders for coupon issuance.
- Correct number of one-time Scout Pass holders for grandfathering.
- No unexpected cohort sizes.

If the dry-run output matches expectations, apply:

```sh
node --env-file=.env.local scripts/migrate-pricing-v2.mjs --apply
```

The script is idempotent (`migration_offers UNIQUE(user_id, offer_type)`). Safe to re-run if interrupted.

---

## T+24h (2026-07-27)

### Stripe Dashboard review

In the Stripe Dashboard, review the first 24 hours of Season Pass subscriptions:

- Check `season_pass_annual` and `season_pass_monthly` subscription counts.
- Confirm no unexpected refund spike (would indicate pricing confusion).
- Confirm Tournament Pass `payment_intent.created` count is 0 (post-cutover purchases should be impossible).

### Post-cutover readiness check

```sh
node --env-file=.env.local scripts/pricing-v2-readiness.mjs
```

At this point the script should exit 0. The cohort sizing sections will show non-zero Season Pass active counts (expected). Migration offers should show issued > 0 and (optionally) redeemed > 0.

### Close the cutover ticket

Update the cutover tracking ticket with:
- Actual flip time (was it instant or delayed by CDN?).
- Any incidents encountered and links to their runbooks.
- Screenshot of Stripe Dashboard showing first 24h of Season Pass subscriptions.
- Confirmation that `scripts/migrate-pricing-v2.mjs --apply` ran successfully.

---

## Rollback Path (if needed within T+6h)

### When to roll back

- Season Pass checkout is failing (500s from `/api/checkout` with `season_pass_*` SKUs).
- The pricing page is blank or throwing a React error.
- A critical UI regression is confirmed in all three browsers.

Do **not** roll back for: a brief burst of 410s on Tournament Pass (expected), minor visual glitches, or slow CDN propagation.

### Step 1: Force tournament ladder via env var

```sh
# Set env var in Vercel (no code change needed)
vercel env add NEXT_PUBLIC_PRICING_LADDER tournament production

# Trigger a redeployment to pick up the new env var
vercel deploy --prod
```

Wait for the deployment to complete (typically 2–3 minutes on Vercel). Smoke-test.

### Step 2: Surgical per-user fallback (no redeploy)

If only a subset of users are affected and you need immediate relief without a full deploy, the URL `?ladder=tournament` already works for anyone you direct there. Use this for internal QA while the redeploy is in flight.

### Critical rollback constraint

**Rollback restores the page layout only.** `isSkuActive()` still checks `tournament_pass.enabledUntil = '2026-07-26T00:00:00Z'` and returns `false`. If you roll back and want Tournament Pass to be purchasable again, you must **also**:

1. Bump `enabledUntil` in `src/lib/entitlements/pricing.ts` to a new future date.
2. Merge and deploy that change.
3. Confirm the `isSkuActive()` checks in `/api/checkout/upgrade` and `/api/checkout/upgrade-quote` also reflect the new date.

Do not do this without deliberate sign-off — re-enabling Tournament Pass purchases post-WC-final requires product approval.

---

## Post-Cutover Followups (T+72h)

- [ ] Remove `NEXT_PUBLIC_PRICING_LADDER` env var override from all environments (if it was added during staging or rollback testing) once the production flip is confirmed stable.
- [ ] Update `scripts/verify.sh` Gate 5 comment to reflect that `pricing-cutover.spec.ts` is part of the required E2E suite. The gate already runs `npx playwright test --reporter=line` (no file filter), so the new spec is picked up automatically — no change to `verify.sh` is required.
- [ ] Archive the pre-cutover screenshot from `artifacts/` per the 90-day retention policy.
- [ ] Delete this runbook after 90 days (no earlier than 2026-10-24).

---

## Inconsistencies and Flags

The following were noted during runbook preparation and require human resolution before 2026-07-26:

1. **`scripts/migrate-pricing-v2.mjs` does not paginate the Tournament Pass holder query.** It uses a bare `.select(...).gt(...)` without `.range()` or `{ count: 'exact' }`. If the tournament_pass cohort exceeds 1000 rows, the script will silently process only the first 1000 (Supabase JS default truncation). The readiness script (`pricing-v2-readiness.mjs`) correctly uses `.range(0, MAX_ROWS-1)` and `{ count: 'exact' }` — if the readiness script reports > 1000 Tournament Pass holders, patch the migrate script before running `--apply`.

2. **CDN rendering mode is not documented.** The runbook assumes you know whether `/en/pricing` is statically or dynamically rendered. Check `x-nextjs-cache` in the response headers and document it in the T-24h section before execution.

3. **Cohort D definition needs product sign-off.** Tournament Pass `enabledUntil` is 60 days from purchase. Any row with `valid_until > 2026-09-24` is either a manual grant or a data anomaly. Query for these before T-7 and confirm with product.

4. **`scripts/pricing-v2-readiness.mjs` requires `@supabase/supabase-js` and `stripe` as runtime deps.** Confirm these are installed in the env where you run the script (`npm ls @supabase/supabase-js stripe`). If running in CI without the full `node_modules`, install them first.

---

## References

- `src/lib/pricing-config.ts` — `PRICING_V2_ACTIVATION`, `pricingLadder()`
- `src/lib/entitlements/pricing.ts` — `PASS_SKUS`, `isSkuActive()`
- `src/components/monetization/PricingTiers.tsx` — orchestrator (SSR-safe ladder seeding)
- `tests/e2e/pricing-cutover.spec.ts` — cutover E2E spec (this runbook's Playwright counterpart)
- `scripts/pricing-v2-readiness.mjs` — pre-cutover audit
- `scripts/migrate-pricing-v2.mjs` — cohort migration (dry-run by default, `--apply` to write)
- `docs/runbooks/2026-05-19-entitlements-p0-recovery.md` — DB migration protocol reference
- CLAUDE.md Engineering patterns — `assertOk` pattern, Supabase 1000-row truncation, date-gated dual-funnel
