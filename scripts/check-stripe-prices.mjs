#!/usr/bin/env node
/**
 * Pre-launch verifier — every Price ID referenced by the SKU registry
 * must resolve to an active Stripe Price. Fails build on missing or inactive prices.
 *
 * Usage:   node scripts/check-stripe-prices.mjs
 * Exits 0 when all live, 1 otherwise. Run from scripts/verify.sh.
 */

import Stripe from 'stripe'
import { readFileSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
loadEnvLocal()

// Mirror PASS_SKUS from src/lib/entitlements/pricing.ts. Keep in sync.
const REQUIRED_ENV_VARS = [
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

// Optional: Team Pass / legacy Scout Pass kept for legacy entitlement display only,
// not for purchase. Warn if missing instead of failing.
const OPTIONAL_ENV_VARS = [
  'STRIPE_TEAM_PASS_PRICE_ID',
  'STRIPE_SCOUT_PASS_PRICE_ID',
]

const stripeKey = process.env.STRIPE_SECRET_KEY
if (!stripeKey) {
  console.error('FATAL: STRIPE_SECRET_KEY missing')
  process.exit(1)
}
const stripe = new Stripe(stripeKey, { apiVersion: '2026-03-25.dahlia' })

const failures = []
const warnings = []

console.log('[check-stripe-prices] verifying v2 SKU registry against Stripe...\n')

for (const envVar of REQUIRED_ENV_VARS) {
  const priceId = process.env[envVar]
  if (!priceId || priceId === 'price_xxx') {
    failures.push(`  ${envVar}: env var not set`)
    continue
  }
  try {
    const price = await stripe.prices.retrieve(priceId)
    if (!price.active) {
      failures.push(`  ${envVar} (${priceId}): price exists but is inactive`)
    } else {
      const amount = price.unit_amount != null ? `$${(price.unit_amount / 100).toFixed(2)}` : '?'
      const interval = price.recurring?.interval ?? 'one-time'
      console.log(`  OK ${envVar.padEnd(48)} ${priceId} ${amount} / ${interval}`)
    }
  } catch (err) {
    failures.push(`  ${envVar} (${priceId}): ${err.message}`)
  }
}

for (const envVar of OPTIONAL_ENV_VARS) {
  const priceId = process.env[envVar]
  if (!priceId || priceId === 'price_xxx') {
    warnings.push(`  ${envVar}: env var not set (legacy/optional)`)
    continue
  }
  try {
    const price = await stripe.prices.retrieve(priceId)
    if (!price.active) warnings.push(`  ${envVar}: inactive`)
  } catch (err) {
    warnings.push(`  ${envVar}: ${err.message}`)
  }
}

if (warnings.length > 0) {
  console.log('\n[check-stripe-prices] warnings (legacy/optional):')
  warnings.forEach(w => console.log(w))
}

if (failures.length > 0) {
  console.error('\n[check-stripe-prices] FAIL:')
  failures.forEach(f => console.error(f))
  process.exit(1)
}

console.log('\n[check-stripe-prices] all required prices verified.')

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
