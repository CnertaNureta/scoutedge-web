import type { BillingPeriod, EntitlementType } from './types'

export type PassSkuId =
  | 'match_pass'
  | 'team_pass'
  | 'tournament_pass'
  | 'season_pass_monthly'
  | 'season_pass_annual'
  | 'scout_pass_solo_monthly'
  | 'scout_pass_solo_annual'
  | 'scout_pass_studio_monthly'
  | 'scout_pass_studio_annual'
  | 'scout_pass_syndicate_monthly'
  | 'scout_pass_syndicate_annual'

export interface PassSku {
  id: PassSkuId
  entitlementType: EntitlementType
  billingPeriod: BillingPeriod
  seats: number
  durationDays: number
  priceCents: number
  priceIdEnv: string
  label: string
  /** false for SKUs that are no longer sold but still honored for existing holders */
  enabled: boolean
  /** Tournament Pass is sunset after this date if set */
  enabledUntil?: string
}

const DAY = 1
const MONTH = 30
const YEAR = 365
const HOURS_48 = 2

export const PASS_SKUS: Record<PassSkuId, PassSku> = {
  match_pass: {
    id: 'match_pass',
    entitlementType: 'match_pass',
    billingPeriod: 'one_time',
    seats: 1,
    durationDays: HOURS_48,
    priceCents: 399,
    priceIdEnv: 'STRIPE_MATCH_PASS_PRICE_ID',
    label: 'Match Pass',
    enabled: true,
  },
  team_pass: {
    id: 'team_pass',
    entitlementType: 'team_pass',
    billingPeriod: 'one_time',
    seats: 1,
    durationDays: 60 * DAY,
    priceCents: 499,
    priceIdEnv: 'STRIPE_TEAM_PASS_PRICE_ID',
    label: 'Team Pass',
    enabled: false, // killed in v2; legacy entitlements honored
  },
  tournament_pass: {
    id: 'tournament_pass',
    entitlementType: 'tournament_pass',
    billingPeriod: 'one_time',
    seats: 1,
    durationDays: 60 * DAY,
    priceCents: 3999,
    priceIdEnv: 'STRIPE_TOURNAMENT_PASS_PRICE_ID',
    label: 'Tournament Pass',
    enabled: true,
    enabledUntil: '2026-07-26T00:00:00Z',
  },
  season_pass_monthly: {
    id: 'season_pass_monthly',
    entitlementType: 'season_pass',
    billingPeriod: 'monthly',
    seats: 1,
    durationDays: MONTH,
    priceCents: 1799,
    priceIdEnv: 'STRIPE_SEASON_PASS_MONTHLY_PRICE_ID',
    label: 'Season Pass — Monthly',
    enabled: true,
  },
  season_pass_annual: {
    id: 'season_pass_annual',
    entitlementType: 'season_pass',
    billingPeriod: 'annual',
    seats: 1,
    durationDays: YEAR,
    priceCents: 14900,
    priceIdEnv: 'STRIPE_SEASON_PASS_ANNUAL_PRICE_ID',
    label: 'Season Pass — Annual',
    enabled: true,
  },
  scout_pass_solo_monthly: {
    id: 'scout_pass_solo_monthly',
    entitlementType: 'scout_pass',
    billingPeriod: 'monthly',
    seats: 1,
    durationDays: MONTH,
    priceCents: 3900,
    priceIdEnv: 'STRIPE_SCOUT_PASS_SOLO_MONTHLY_PRICE_ID',
    label: 'Scout Pass Solo — Monthly',
    enabled: true,
  },
  scout_pass_solo_annual: {
    id: 'scout_pass_solo_annual',
    entitlementType: 'scout_pass',
    billingPeriod: 'annual',
    seats: 1,
    durationDays: YEAR,
    priceCents: 34900,
    priceIdEnv: 'STRIPE_SCOUT_PASS_SOLO_ANNUAL_PRICE_ID',
    label: 'Scout Pass Solo — Annual',
    enabled: true,
  },
  scout_pass_studio_monthly: {
    id: 'scout_pass_studio_monthly',
    entitlementType: 'scout_pass',
    billingPeriod: 'monthly',
    seats: 3,
    durationDays: MONTH,
    priceCents: 9900,
    priceIdEnv: 'STRIPE_SCOUT_PASS_STUDIO_MONTHLY_PRICE_ID',
    label: 'Scout Pass Studio — Monthly',
    enabled: true,
  },
  scout_pass_studio_annual: {
    id: 'scout_pass_studio_annual',
    entitlementType: 'scout_pass',
    billingPeriod: 'annual',
    seats: 3,
    durationDays: YEAR,
    priceCents: 84900,
    priceIdEnv: 'STRIPE_SCOUT_PASS_STUDIO_ANNUAL_PRICE_ID',
    label: 'Scout Pass Studio — Annual',
    enabled: true,
  },
  scout_pass_syndicate_monthly: {
    id: 'scout_pass_syndicate_monthly',
    entitlementType: 'scout_pass',
    billingPeriod: 'monthly',
    seats: 10,
    durationDays: MONTH,
    priceCents: 27900,
    priceIdEnv: 'STRIPE_SCOUT_PASS_SYNDICATE_MONTHLY_PRICE_ID',
    label: 'Scout Pass Syndicate — Monthly',
    enabled: true,
  },
  scout_pass_syndicate_annual: {
    id: 'scout_pass_syndicate_annual',
    entitlementType: 'scout_pass',
    billingPeriod: 'annual',
    seats: 10,
    durationDays: YEAR,
    priceCents: 239000,
    priceIdEnv: 'STRIPE_SCOUT_PASS_SYNDICATE_ANNUAL_PRICE_ID',
    label: 'Scout Pass Syndicate — Annual',
    enabled: true,
  },
}

export function getSku(id: PassSkuId): PassSku | undefined {
  return PASS_SKUS[id]
}

export function isSkuActive(sku: PassSku, now = new Date()): boolean {
  if (!sku.enabled) return false
  if (sku.enabledUntil && now >= new Date(sku.enabledUntil)) return false
  return true
}

export function getDurationMs(sku: PassSku): number {
  return sku.durationDays * 24 * 60 * 60 * 1000
}

/**
 * Legacy display metadata. Kept so existing Paywall / UpsellBanner copy paths still resolve
 * without breaking when given an EntitlementType (rather than a full SKU id).
 */
export const PASS_PRICES: Record<EntitlementType, { amount: number; label: string; description: string }> = {
  match_pass: { amount: 399, label: 'Match Pass', description: 'Live stats, AI model edge, odds tracking & signals for one match' },
  team_pass: { amount: 499, label: 'Team Pass', description: 'Complete intel for one team' },
  tournament_pass: { amount: 3999, label: 'Tournament Pass', description: 'All matches, all teams through the tournament' },
  season_pass: { amount: 1799, label: 'Season Pass', description: 'All matches, all teams, ROI tracker & alerts — billed monthly or annually' },
  scout_pass: { amount: 3900, label: 'Scout Pass Solo', description: 'Live edge engine, in-play alerts, and odds-tracking ROI for serious bettors' },
}
