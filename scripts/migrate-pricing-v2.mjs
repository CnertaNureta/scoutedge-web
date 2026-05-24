#!/usr/bin/env node
/**
 * Pricing v2 migration script — idempotent.
 *
 * Handles in-flight users on the 2026-07-26 cutover:
 *   - Active Match Pass     → no-op (48h passes expire fast)
 *   - Active Team Pass      → log + email offer (handled by ops separately)
 *   - Active Tournament Pass → issue 30%-off Season Pass Annual coupon
 *   - Active one-time Scout Pass ($199) → grandfather: insert paired
 *     scout_pass_solo_annual entitlement with valid_until = original + 365d
 *
 * Usage:
 *   node scripts/migrate-pricing-v2.mjs                  # dry run by default
 *   node scripts/migrate-pricing-v2.mjs --apply          # write to DB + Stripe
 *   node scripts/migrate-pricing-v2.mjs --cohort=scout   # restrict cohort
 *
 * Env required (read from .env.local if present):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   STRIPE_SECRET_KEY
 *
 * Idempotency keys:
 *   - migration_offers UNIQUE(user_id, offer_type)
 *   - paired entitlement check: same user_id + entitlement_type='scout_pass' + billing_period='annual' + auto_renew=false
 */

import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
loadEnvLocal()
const PAGINATION_LIMIT = 1000

const APPLY = process.argv.includes('--apply')
const COHORT_ARG = process.argv.find(a => a.startsWith('--cohort='))
const COHORT = COHORT_ARG ? COHORT_ARG.split('=')[1] : 'all'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const STRIPE_KEY = process.env.STRIPE_SECRET_KEY

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('FATAL: Supabase env vars missing')
  process.exit(1)
}
if (!STRIPE_KEY) {
  console.error('FATAL: STRIPE_SECRET_KEY missing')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
const stripe = new Stripe(STRIPE_KEY, { apiVersion: '2026-03-25.dahlia' })

const COUPON_ID = process.env.STRIPE_SEASON_ANNUAL_30PCT_COUPON_ID
const OFFER_EXPIRY_DAYS = 14
const YEAR_MS = 365 * 24 * 60 * 60 * 1000

console.log(`[migrate-pricing-v2] ${APPLY ? 'APPLY' : 'DRY-RUN'} — cohort=${COHORT}\n`)

if (COHORT === 'all' || COHORT === 'tournament') {
  await migrateTournamentHolders()
}
if (COHORT === 'all' || COHORT === 'scout') {
  await grandfatherOneTimeScoutPass()
}
if (COHORT === 'all' || COHORT === 'team') {
  await reportTeamPassHolders()
}

console.log('\n[migrate-pricing-v2] done.')

async function migrateTournamentHolders() {
  console.log('— Tournament Pass holders ——')
  const nowIso = new Date().toISOString()
  const { data: holders, error } = await fetchAllPages(from =>
    supabase
      .from('user_entitlements')
      .select('id, user_id, valid_until')
      .eq('entitlement_type', 'tournament_pass')
      .gt('valid_until', nowIso)
      .order('id', { ascending: true })
      .range(from, from + PAGINATION_LIMIT - 1)
  )
  if (error) {
    console.error('  query failed:', error)
    return
  }
  console.log(`  found ${holders?.length ?? 0} active Tournament Pass holders`)

  if (!holders || holders.length === 0) return
  if (!COUPON_ID) {
    console.warn('  WARN: STRIPE_SEASON_ANNUAL_30PCT_COUPON_ID not set — skipping coupon issuance')
    return
  }

  for (const h of holders) {
    const { data: existing } = await supabase
      .from('migration_offers')
      .select('id')
      .eq('user_id', h.user_id)
      .eq('offer_type', 'tournament_to_season_30pct')
      .maybeSingle()

    if (existing) {
      console.log(`  skip user=${h.user_id} (offer already issued)`)
      continue
    }

    const expiresAt = new Date(Date.now() + OFFER_EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString()

    if (!APPLY) {
      console.log(`  would issue coupon → user=${h.user_id} (expires ${expiresAt})`)
      continue
    }

    try {
      const promo = await stripe.promotionCodes.create({
        coupon: COUPON_ID,
        max_redemptions: 1,
        expires_at: Math.floor(Date.parse(expiresAt) / 1000),
        metadata: { supabase_user_id: h.user_id, offer_type: 'tournament_to_season_30pct' },
      })
      await supabase.from('migration_offers').insert({
        user_id: h.user_id,
        offer_type: 'tournament_to_season_30pct',
        stripe_promotion_code_id: promo.id,
        expires_at: expiresAt,
      })
      console.log(`  issued coupon ${promo.code} → user=${h.user_id}`)
    } catch (err) {
      console.error(`  FAIL user=${h.user_id}:`, err.message)
    }
  }
}

async function grandfatherOneTimeScoutPass() {
  console.log('\n— One-time Scout Pass ($199) holders ——')
  const nowIso = new Date().toISOString()
  const { data: holders, error } = await fetchAllPages(from =>
    supabase
      .from('user_entitlements')
      .select('id, user_id, valid_until, amount_paid_cents, billing_period, auto_renew')
      .eq('entitlement_type', 'scout_pass')
      .gt('valid_until', nowIso)
      .or('billing_period.is.null,billing_period.eq.one_time')
      .order('id', { ascending: true })
      .range(from, from + PAGINATION_LIMIT - 1)
  )
  if (error) {
    console.error('  query failed:', error)
    return
  }
  console.log(`  found ${holders?.length ?? 0} one-time Scout Pass holders`)
  if (!holders || holders.length === 0) return

  for (const h of holders) {
    // Idempotency: skip if user already has a Solo Annual grandfathered row
    const { data: paired } = await supabase
      .from('user_entitlements')
      .select('id')
      .eq('user_id', h.user_id)
      .eq('entitlement_type', 'scout_pass')
      .eq('billing_period', 'annual')
      .eq('auto_renew', false)
      .maybeSingle()
    if (paired) {
      console.log(`  skip user=${h.user_id} (already grandfathered)`)
      continue
    }

    const newValidUntil = new Date(Date.parse(h.valid_until) + YEAR_MS).toISOString()

    if (!APPLY) {
      console.log(`  would grandfather → user=${h.user_id} (valid_until ${newValidUntil})`)
      continue
    }

    const { error: insertErr } = await supabase.from('user_entitlements').insert({
      user_id: h.user_id,
      entitlement_type: 'scout_pass',
      scope: null,
      amount_paid_cents: 0,
      valid_from: nowIso,
      valid_until: newValidUntil,
      billing_period: 'annual',
      max_seats: 1,
      auto_renew: false,
    })

    if (insertErr) {
      console.error(`  FAIL user=${h.user_id}:`, insertErr.message)
    } else {
      console.log(`  grandfathered user=${h.user_id} → ${newValidUntil}`)
    }
  }
}

async function reportTeamPassHolders() {
  console.log('\n— Team Pass holders (informational) ——')
  const nowIso = new Date().toISOString()
  const { data: holders, error } = await fetchAllPages(from =>
    supabase
      .from('user_entitlements')
      .select('user_id')
      .eq('entitlement_type', 'team_pass')
      .gt('valid_until', nowIso)
      .order('id', { ascending: true })
      .range(from, from + PAGINATION_LIMIT - 1)
  )
  if (error) {
    console.error('  query failed:', error)
    return
  }
  const uniqueUsers = new Set((holders ?? []).map(h => h.user_id)).size
  console.log(`  active Team Pass rows: ${holders?.length ?? 0}; unique users: ${uniqueUsers}`)
  console.log('  ops action: send Season Pass 30-day free coupon via marketing platform.')
}

async function fetchAllPages(fetchPage) {
  const rows = []
  let from = 0

  while (true) {
    const { data, error } = await fetchPage(from)
    if (error) {
      return { data: null, error }
    }

    const pageRows = data ?? []
    rows.push(...pageRows)

    if (pageRows.length < PAGINATION_LIMIT) {
      break
    }

    from += PAGINATION_LIMIT
  }

  return { data: rows, error: null }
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
    // Strip inline ` # comment`, surrounding quotes, then trim.
    process.env[k] = v.replace(/\s+#.*$/, '').replace(/^["']|["']$/g, '').trim()
  }
}
