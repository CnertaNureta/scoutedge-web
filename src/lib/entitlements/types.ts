export type EntitlementType =
  | 'match_pass'
  | 'team_pass'
  | 'tournament_pass'
  | 'season_pass'
  | 'scout_pass'

export type SubscriptionTier =
  | 'free'
  | 'match_pass'
  | 'team_pass'
  | 'tournament_pass'
  | 'season_pass'
  | 'scout_pass'

export type BillingPeriod = 'one_time' | 'monthly' | 'annual'

export interface Entitlement {
  id: string
  entitlement_type: EntitlementType
  scope: string | null
  valid_from: string
  valid_until: string
  billing_period?: BillingPeriod
  max_seats?: number
  stripe_subscription_id?: string | null
  canceled_at?: string | null
  shared_via_seat?: boolean
}

export interface EntitlementWithAmount extends Entitlement {
  amount_paid_cents: number
}

export const TIER_HIERARCHY: Record<EntitlementType, number> = {
  match_pass: 1,
  team_pass: 2,
  tournament_pass: 3,
  season_pass: 4,
  scout_pass: 5,
}

export type ContentType =
  | 'match'
  | 'team'
  | 'daily_briefing'
  | 'prediction'
  | 'blog'
  | 'live_analytics'
  | 'bracket_simulator'
  | 'scout_report'
  | 'player_intel'

export const SCOUT_ONLY_FEATURES = new Set<ContentType>([
  'live_analytics',
  'bracket_simulator',
  'scout_report',
  'player_intel',
])
