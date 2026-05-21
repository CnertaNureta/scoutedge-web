#!/usr/bin/env node
/**
 * Pricing v2 readiness check — READ-ONLY pre-cutover audit.
 *
 * Run this before 2026-07-26 to size the impact of migrate-pricing-v2.mjs:
 *   - How many users will get coupons / be grandfathered?
 *   - How much revenue is "in flight" that needs handling?
 *   - Is every Stripe Price / Coupon configured?
 *   - Has the schema migration been applied?
 *   - Did the migration already run (idempotency check)?
 *
 * Usage:
 *   node scripts/pricing-v2-readiness.mjs            # human-readable report
 *   node scripts/pricing-v2-readiness.mjs --json     # machine-readable
 *
 * Exit codes:
 *   0  ready to fire migrate-pricing-v2.mjs --apply
 *   1  blocker (missing config, schema not applied)
 *   2  warning (cohort empty, coupon inactive, etc.)
 */

import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
loadEnvLocal()

const JSON_OUT = process.argv.includes('--json')
const log = (...args) => { if (!JSON_OUT) console.log(...args) }

const REQUIRED_PRICE_ENVS = [
  'STRIPE_MATCH_PASS_PRICE_ID',
  'STRIPE_TOURNAMENT_PASS_PRICE_ID',
  'STRIPE_SEASON_PASS_MONTHLY_PRICE_ID',
  'STRIPE_SEASON_PASS_ANNUAL_PRICE_ID',
  'STRIPE_SCOUT_PASS_SOLO_MONTHLY_PRICE_ID',
  'STRIPE_SCOUT_PASS_SOLO_ANNUAL_PRICE_ID',
  'STRIPE_SCOUT_PASS_STUDIO_MONTHLY_PRICE_ID',
  'STRIPE_SCOUT_PASS_STUDIO_ANNUAL_PRICE_ID',
  'STRIPE_SCOUT_PASS_SYNDICATE_MONTHLY_PRICE_ID',
  'STRIPE_SCOUT_PASS_SYNDICATE_ANNUAL_PRICE_ID',
]

const blockers = []
const warnings = []
const report = {
  config: { supabase: false, stripe: false, coupon: null, prices: { ok: 0, missing: [], inactive: [] } },
  schema: { user_entitlements_v2_columns: false, entitlement_seats: false, migration_offers: false },
  cohorts: {
    tournament_pass: { count: 0, revenue_cents: 0, soonest_expiry: null, latest_expiry: null },
    one_time_scout_pass: { count: 0, revenue_cents: 0, soonest_expiry: null, latest_expiry: null },
    team_pass: { count: 0, unique_users: 0, revenue_cents: 0 },
    match_pass: { count: 0, revenue_cents: 0 },
  },
  v2_state: {
    season_pass_active: 0,
    scout_pass_subscriptions_active: 0,
    migration_offers_issued: 0,
    migration_offers_redeemed: 0,
    grandfathered_scout_rows: 0,
  },
}

log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
log('  Pricing v2 readiness check')
log('  Run:', new Date().toISOString())
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

// ─── 1. Config check ─────────────────────────────────────────────────────
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY
const COUPON_ID = process.env.STRIPE_SEASON_ANNUAL_30PCT_COUPON_ID

if (!SUPABASE_URL || !SUPABASE_KEY) {
  blockers.push('Supabase env vars missing (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY)')
} else {
  report.config.supabase = true
}
if (!STRIPE_KEY) {
  blockers.push('STRIPE_SECRET_KEY missing')
} else {
  report.config.stripe = true
}

if (blockers.length > 0) {
  log('❌ Cannot proceed — blockers:')
  for (const b of blockers) log('   ·', b)
  finish(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
const stripe = new Stripe(STRIPE_KEY, { apiVersion: '2026-03-25.dahlia' })

// Distinguish transient Stripe failures (429, 5xx, network) from genuine misconfig.
// Transient → warning; missing/inactive → blocker.
function isTransientStripeError(err) {
  const status = err?.statusCode ?? err?.raw?.statusCode
  if (status === 429) return true
  if (typeof status === 'number' && status >= 500 && status < 600) return true
  if (err?.type === 'StripeConnectionError') return true
  if (err?.code === 'ETIMEDOUT' || err?.code === 'ECONNRESET' || err?.code === 'ENOTFOUND') return true
  return false
}

const transientErrors = []

log('§ 1. Config\n')
log(`  ✓ Supabase URL: ${SUPABASE_URL.replace(/https:\/\/([^.]+).*/, 'https://$1.supabase.co')}`)
log(`  ✓ Stripe key: ${STRIPE_KEY.slice(0, 8)}… (${STRIPE_KEY.startsWith('sk_live_') ? 'LIVE' : 'TEST'})`)

// ─── 2. Stripe Price IDs ─────────────────────────────────────────────────
log('\n§ 2. Stripe Price IDs\n')
for (const envVar of REQUIRED_PRICE_ENVS) {
  const id = process.env[envVar]
  if (!id || id === 'price_xxx') {
    report.config.prices.missing.push(envVar)
    log(`  ✗ ${envVar.padEnd(48)} NOT SET`)
    continue
  }
  try {
    const price = await stripe.prices.retrieve(id)
    if (!price.active) {
      report.config.prices.inactive.push(envVar)
      log(`  ⚠ ${envVar.padEnd(48)} ${id} INACTIVE`)
    } else {
      report.config.prices.ok += 1
      const amount = price.unit_amount != null ? `$${(price.unit_amount / 100).toFixed(2)}` : '?'
      const interval = price.recurring?.interval ?? 'one-time'
      log(`  ✓ ${envVar.padEnd(48)} ${id} ${amount.padStart(8)} / ${interval}`)
    }
  } catch (err) {
    if (isTransientStripeError(err)) {
      transientErrors.push(`${envVar}: Stripe ${err.statusCode ?? err.code ?? 'transient'}`)
      log(`  ⚠ ${envVar.padEnd(48)} ${id} TRANSIENT (${err.statusCode ?? err.code ?? '?'}) — retry`)
    } else {
      report.config.prices.missing.push(envVar)
      log(`  ✗ ${envVar.padEnd(48)} ${id} ${err.message}`)
    }
  }
}

if (transientErrors.length > 0) {
  warnings.push(`${transientErrors.length} Stripe API call(s) returned transient errors — retry before concluding misconfigured`)
}
if (report.config.prices.missing.length > 0) {
  blockers.push(`${report.config.prices.missing.length} required Price ID(s) missing or unreadable`)
}
if (report.config.prices.inactive.length > 0) {
  warnings.push(`${report.config.prices.inactive.length} Price ID(s) inactive — activate before cutover`)
}

// ─── 3. Stripe coupon ────────────────────────────────────────────────────
log('\n§ 3. Migration coupon\n')
if (!COUPON_ID) {
  warnings.push('STRIPE_SEASON_ANNUAL_30PCT_COUPON_ID not set — Tournament cohort will be skipped on --apply')
  log('  ⚠ STRIPE_SEASON_ANNUAL_30PCT_COUPON_ID not set')
} else {
  try {
    const coupon = await stripe.coupons.retrieve(COUPON_ID)
    report.config.coupon = {
      id: coupon.id,
      percent_off: coupon.percent_off,
      duration: coupon.duration,
      valid: coupon.valid,
      times_redeemed: coupon.times_redeemed,
    }
    if (!coupon.valid) {
      warnings.push(`Coupon ${COUPON_ID} is not valid (expired or fully redeemed)`)
      log(`  ⚠ ${COUPON_ID}  NOT VALID (expired or maxed redemptions)`)
    } else {
      log(`  ✓ ${COUPON_ID}  ${coupon.percent_off}% off, duration=${coupon.duration}, redeemed=${coupon.times_redeemed}`)
    }
  } catch (err) {
    if (isTransientStripeError(err)) {
      transientErrors.push(`coupon: Stripe ${err.statusCode ?? err.code ?? 'transient'}`)
      log(`  ⚠ ${COUPON_ID}  TRANSIENT (${err.statusCode ?? err.code ?? '?'}) — retry`)
    } else {
      blockers.push(`Coupon ${COUPON_ID} unreadable: ${err.message}`)
      log(`  ✗ ${COUPON_ID}  ${err.message}`)
    }
  }
}

// ─── 4. Schema state ─────────────────────────────────────────────────────
log('\n§ 4. Schema state (v2 migration applied?)\n')

const colCheck = await supabase
  .from('user_entitlements')
  .select('id, billing_period, max_seats, stripe_subscription_id, current_period_end, canceled_at, auto_renew')
  .limit(1)

if (colCheck.error) {
  blockers.push(`user_entitlements v2 columns missing: ${colCheck.error.message}`)
  log(`  ✗ user_entitlements columns:  ${colCheck.error.message}`)
} else {
  report.schema.user_entitlements_v2_columns = true
  log('  ✓ user_entitlements has v2 columns (billing_period, max_seats, ...)')
}

const seatsCheck = await supabase.from('entitlement_seats').select('id').limit(1)
if (seatsCheck.error) {
  blockers.push(`entitlement_seats table missing: ${seatsCheck.error.message}`)
  log(`  ✗ entitlement_seats:  ${seatsCheck.error.message}`)
} else {
  report.schema.entitlement_seats = true
  log('  ✓ entitlement_seats table exists')
}

const offersCheck = await supabase.from('migration_offers').select('id').limit(1)
if (offersCheck.error) {
  blockers.push(`migration_offers table missing: ${offersCheck.error.message}`)
  log(`  ✗ migration_offers:  ${offersCheck.error.message}`)
} else {
  report.schema.migration_offers = true
  log('  ✓ migration_offers table exists')
}

// ─── 5. Cohort sizing ────────────────────────────────────────────────────
// Supabase JS truncates `.select()` at 1000 rows by default. For accurate
// cohort sizing we use `{ count: 'exact' }` to get the true population count
// and `.range(0, MAX_ROWS - 1)` for the rows we actually iterate.
// If the true count exceeds MAX_ROWS, we warn and report what we have.
const MAX_ROWS = 10000
log('\n§ 5. Cohort sizing (active entitlements right now)\n')
const nowIso = new Date().toISOString()

function flagTruncation(cohortName, count, rowsLen) {
  if (typeof count === 'number' && count > rowsLen) {
    warnings.push(`${cohortName}: true count ${count} exceeds sample ${rowsLen} — revenue/expiry stats are based on first ${rowsLen} rows only`)
  }
}

// 5a. Tournament Pass
const tp = await supabase
  .from('user_entitlements')
  .select('user_id, amount_paid_cents, valid_until', { count: 'exact' })
  .eq('entitlement_type', 'tournament_pass')
  .gt('valid_until', nowIso)
  .range(0, MAX_ROWS - 1)

if (tp.error) {
  warnings.push(`Tournament Pass query failed: ${tp.error.message}`)
} else {
  const rows = tp.data ?? []
  const trueCount = tp.count ?? rows.length
  flagTruncation('tournament_pass', trueCount, rows.length)
  const revenue = rows.reduce((s, r) => s + (r.amount_paid_cents ?? 0), 0)
  const expiries = rows.map(r => r.valid_until).sort()
  report.cohorts.tournament_pass = {
    count: trueCount,
    revenue_cents: revenue,
    soonest_expiry: expiries[0] ?? null,
    latest_expiry: expiries[expiries.length - 1] ?? null,
  }
  log(`  Tournament Pass holders:        ${String(trueCount).padStart(6)}   revenue: $${(revenue / 100).toFixed(2)}`)
  if (trueCount > 0) {
    log(`    → will receive 30%-off Season Annual coupon (valid 14 days)`)
    log(`    → expiries (sample): ${expiries[0]} … ${expiries[expiries.length - 1]}`)
  }
}

// 5b. One-time Scout Pass — push filter to DB to match migrate-pricing-v2.mjs exactly
const scoutOneTime = await supabase
  .from('user_entitlements')
  .select('user_id, amount_paid_cents, valid_until', { count: 'exact' })
  .eq('entitlement_type', 'scout_pass')
  .gt('valid_until', nowIso)
  .or('billing_period.is.null,billing_period.eq.one_time')
  .range(0, MAX_ROWS - 1)

if (scoutOneTime.error) {
  warnings.push(`Scout Pass (one-time) query failed: ${scoutOneTime.error.message}`)
} else {
  const rows = scoutOneTime.data ?? []
  const trueCount = scoutOneTime.count ?? rows.length
  flagTruncation('one_time_scout_pass', trueCount, rows.length)
  const revenue = rows.reduce((s, r) => s + (r.amount_paid_cents ?? 0), 0)
  const expiries = rows.map(r => r.valid_until).sort()
  report.cohorts.one_time_scout_pass = {
    count: trueCount,
    revenue_cents: revenue,
    soonest_expiry: expiries[0] ?? null,
    latest_expiry: expiries[expiries.length - 1] ?? null,
  }
  log(`  One-time Scout Pass holders:    ${String(trueCount).padStart(6)}   revenue: $${(revenue / 100).toFixed(2)}`)
  if (trueCount > 0) {
    log(`    → will be grandfathered as Scout Pass Solo Annual (+365d from original expiry)`)
  }
}

// 5b'. Scout Pass subscription rows (informational — already on v2, left alone)
const scoutSubs = await supabase
  .from('user_entitlements')
  .select('id', { count: 'exact', head: true })
  .eq('entitlement_type', 'scout_pass')
  .gt('valid_until', nowIso)
  .in('billing_period', ['monthly', 'annual'])

if (!scoutSubs.error) {
  report.v2_state.scout_pass_subscriptions_active = scoutSubs.count ?? 0
  if ((scoutSubs.count ?? 0) > 0) {
    log(`  Scout Pass subscription rows:   ${String(scoutSubs.count).padStart(6)}   (already on v2 — left alone)`)
  }
}

// 5c. Team Pass
const team = await supabase
  .from('user_entitlements')
  .select('user_id, amount_paid_cents', { count: 'exact' })
  .eq('entitlement_type', 'team_pass')
  .gt('valid_until', nowIso)
  .range(0, MAX_ROWS - 1)

if (team.error) {
  warnings.push(`Team Pass query failed: ${team.error.message}`)
} else {
  const rows = team.data ?? []
  const trueCount = team.count ?? rows.length
  flagTruncation('team_pass', trueCount, rows.length)
  const revenue = rows.reduce((s, r) => s + (r.amount_paid_cents ?? 0), 0)
  const uniqueUsers = new Set(rows.map(r => r.user_id)).size
  report.cohorts.team_pass = { count: trueCount, unique_users: uniqueUsers, revenue_cents: revenue }
  log(`  Team Pass holders:              ${String(trueCount).padStart(6)} rows / ${String(uniqueUsers).padStart(4)} unique users (sample)   revenue: $${(revenue / 100).toFixed(2)}`)
  if (trueCount > 0) {
    log(`    → ops action: send 30-day-free Season Pass coupon via marketing platform`)
  }
}

// 5d. Match Pass (informational)
const match = await supabase
  .from('user_entitlements')
  .select('id, amount_paid_cents', { count: 'exact' })
  .eq('entitlement_type', 'match_pass')
  .gt('valid_until', nowIso)
  .range(0, MAX_ROWS - 1)

if (!match.error) {
  const rows = match.data ?? []
  const trueCount = match.count ?? rows.length
  flagTruncation('match_pass', trueCount, rows.length)
  const revenue = rows.reduce((s, r) => s + (r.amount_paid_cents ?? 0), 0)
  report.cohorts.match_pass = { count: trueCount, revenue_cents: revenue }
  log(`  Match Pass (active 48h windows):${String(trueCount).padStart(6)}   revenue: $${(revenue / 100).toFixed(2)}   (no migration — let them expire)`)
}

// ─── 6. v2 state (was migration already run?) ────────────────────────────
log('\n§ 6. Migration idempotency state\n')

const seasonActive = await supabase
  .from('user_entitlements')
  .select('id', { count: 'exact' })
  .eq('entitlement_type', 'season_pass')
  .gt('valid_until', nowIso)

if (!seasonActive.error) {
  report.v2_state.season_pass_active = seasonActive.count ?? 0
  log(`  Active Season Pass entitlements: ${seasonActive.count ?? 0}`)
}

if (report.schema.migration_offers) {
  const issued = await supabase.from('migration_offers').select('id', { count: 'exact' })
  const redeemed = await supabase
    .from('migration_offers')
    .select('id', { count: 'exact' })
    .not('redeemed_at', 'is', null)
  report.v2_state.migration_offers_issued = issued.count ?? 0
  report.v2_state.migration_offers_redeemed = redeemed.count ?? 0
  log(`  migration_offers issued:        ${issued.count ?? 0}   redeemed: ${redeemed.count ?? 0}`)

  const grandfathered = await supabase
    .from('user_entitlements')
    .select('id', { count: 'exact' })
    .eq('entitlement_type', 'scout_pass')
    .eq('billing_period', 'annual')
    .eq('auto_renew', false)
  report.v2_state.grandfathered_scout_rows = grandfathered.count ?? 0
  log(`  grandfathered Scout rows:       ${grandfathered.count ?? 0}`)
}

// `migration_offers` rows are only written by `--apply` (dry-run skips the insert),
// so this is the reliable signal. Grandfathered Scout rows are NOT used here:
// any user who legitimately bought scout_pass_solo_annual and disabled auto_renew
// would create a false positive.
const alreadyRan = report.v2_state.migration_offers_issued > 0
if (alreadyRan) {
  warnings.push('Migration appears to have run already (migration_offers populated) — re-running --apply is idempotent but may surprise you')
}

// ─── 7. Summary ──────────────────────────────────────────────────────────
log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
log('  Summary')
log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

if (blockers.length > 0) {
  log('\n❌ BLOCKERS (must fix before --apply):')
  for (const b of blockers) log('   ·', b)
}
if (warnings.length > 0) {
  log('\n⚠️  WARNINGS:')
  for (const w of warnings) log('   ·', w)
}

const tCount = report.cohorts.tournament_pass.count
const sCount = report.cohorts.one_time_scout_pass.count
const teamUsers = report.cohorts.team_pass.unique_users
log('')
log(`  Expected impact when migrate-pricing-v2.mjs --apply runs:`)
log(`    · ${tCount} Stripe Promotion Codes issued to Tournament Pass holders`)
log(`    · ${sCount} new user_entitlements rows for grandfathered Scout Pass holders`)
log(`    · ${teamUsers} unique Team Pass users to email manually (no script action)`)

if (blockers.length > 0) {
  finish(1)
} else if (warnings.length > 0) {
  finish(2)
} else {
  log('\n✅ READY — safe to run `node scripts/migrate-pricing-v2.mjs --apply`')
  finish(0)
}

function finish(code) {
  if (JSON_OUT) {
    process.stdout.write(JSON.stringify({ blockers, warnings, report, exit_code: code }, null, 2) + '\n')
  }
  process.exit(code)
}

function loadEnvLocal() {
  const path = resolve(__dirname, '../.env.local')
  if (!existsSync(path)) return
  const content = readFileSync(path, 'utf-8')
  for (const line of content.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!m) continue
    const [, k, v] = m
    if (process.env[k]) continue
    // Strip inline ` # comment`, then surrounding quotes, then trim whitespace.
    // Without this, `KEY=value  # comment` silently sets KEY to `value  # comment`
    // and every downstream API call fails with a baffling auth error.
    process.env[k] = v.replace(/\s+#.*$/, '').replace(/^["']|["']$/g, '').trim()
  }
}
