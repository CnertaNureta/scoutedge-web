import Stripe from 'stripe'

let _stripe: Stripe | null = null

export function getStripe(): Stripe {
  if (_stripe) return _stripe

  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    throw new Error('STRIPE_SECRET_KEY not configured')
  }

  _stripe = new Stripe(key, {
    apiVersion: '2026-03-25.dahlia',
    typescript: true,
  })
  return _stripe
}

export const STRIPE_CONFIG = {
  // Legacy one-time pass Price IDs (kept for webhook idempotency on existing rows)
  matchPassPriceId: process.env.STRIPE_MATCH_PASS_PRICE_ID ?? '',
  teamPassPriceId: process.env.STRIPE_TEAM_PASS_PRICE_ID ?? '',
  tournamentPassPriceId: process.env.STRIPE_TOURNAMENT_PASS_PRICE_ID ?? '',
  scoutPassPriceId: process.env.STRIPE_SCOUT_PASS_PRICE_ID ?? '',

  // v2 recurring Price IDs
  seasonPassMonthlyPriceId: process.env.STRIPE_SEASON_PASS_MONTHLY_PRICE_ID ?? '',
  seasonPassAnnualPriceId: process.env.STRIPE_SEASON_PASS_ANNUAL_PRICE_ID ?? '',
  scoutPassSoloMonthlyPriceId: process.env.STRIPE_SCOUT_PASS_SOLO_MONTHLY_PRICE_ID ?? '',
  scoutPassSoloAnnualPriceId: process.env.STRIPE_SCOUT_PASS_SOLO_ANNUAL_PRICE_ID ?? '',
  scoutPassStudioMonthlyPriceId: process.env.STRIPE_SCOUT_PASS_STUDIO_MONTHLY_PRICE_ID ?? '',
  scoutPassStudioAnnualPriceId: process.env.STRIPE_SCOUT_PASS_STUDIO_ANNUAL_PRICE_ID ?? '',
  scoutPassSyndicateMonthlyPriceId: process.env.STRIPE_SCOUT_PASS_SYNDICATE_MONTHLY_PRICE_ID ?? '',
  scoutPassSyndicateAnnualPriceId: process.env.STRIPE_SCOUT_PASS_SYNDICATE_ANNUAL_PRICE_ID ?? '',

  // B2B API tier Price IDs (independent of pass model)
  apiDeveloperPriceId: process.env.STRIPE_API_DEVELOPER_PRICE_ID ?? '',
  apiProfessionalPriceId: process.env.STRIPE_API_PROFESSIONAL_PRICE_ID ?? '',
  apiBasicPriceId: process.env.STRIPE_API_BASIC_PRICE_ID ?? '',
  apiAdvancedPriceId: process.env.STRIPE_API_ADVANCED_PRICE_ID ?? '',
  apiEventPriceId: process.env.STRIPE_API_EVENT_PRICE_ID ?? '',
} as const

/** @deprecated use PassSkuId from @/lib/entitlements/pricing — kept so legacy callers compile */
export type PassType = 'match_pass' | 'team_pass' | 'tournament_pass' | 'scout_pass'

/** @deprecated legacy one-time pass→price lookup; new code should resolve via PASS_SKUS[skuId].priceIdEnv */
export const PASS_PRICE_MAP: Record<PassType, string> = {
  match_pass: STRIPE_CONFIG.matchPassPriceId,
  team_pass: STRIPE_CONFIG.teamPassPriceId,
  tournament_pass: STRIPE_CONFIG.tournamentPassPriceId,
  scout_pass: STRIPE_CONFIG.scoutPassPriceId,
}

export function getWebhookSecret(): string {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) throw new Error('STRIPE_WEBHOOK_SECRET not configured')
  return secret
}
