import { getHighestTier } from './access'
import { PASS_PRICES } from './pricing'
import { type EntitlementType, type EntitlementWithAmount, TIER_HIERARCHY } from './types'

export interface UpgradeQuote {
  targetPass: EntitlementType
  targetPriceCents: number
  creditCents: number
  netPriceCents: number
  creditSources: { type: EntitlementType; count: number; totalCents: number }[]
}

export function computeUpgradeCredit(
  entitlements: EntitlementWithAmount[],
  targetPass: EntitlementType,
): UpgradeQuote {
  const now = new Date().toISOString()
  const active = entitlements.filter(e => e.valid_until > now)

  const targetRank = TIER_HIERARCHY[targetPass]
  const targetPriceCents = PASS_PRICES[targetPass].amount

  const creditablePasses = active.filter(
    e => TIER_HIERARCHY[e.entitlement_type] < targetRank,
  )

  const byType = new Map<EntitlementType, { count: number; totalCents: number }>()
  let totalCredit = 0

  for (const e of creditablePasses) {
    const entry = byType.get(e.entitlement_type) ?? { count: 0, totalCents: 0 }
    entry.count += 1
    entry.totalCents += e.amount_paid_cents
    totalCredit += e.amount_paid_cents
    byType.set(e.entitlement_type, entry)
  }

  const creditCents = Math.min(totalCredit, targetPriceCents)
  const netPriceCents = Math.max(0, targetPriceCents - creditCents)

  const creditSources = Array.from(byType.entries()).map(([type, data]) => ({
    type,
    count: data.count,
    totalCents: data.totalCents,
  }))

  return { targetPass, targetPriceCents, creditCents, netPriceCents, creditSources }
}

export interface UpsellTrigger {
  condition: string
  message: string
  targetPass: EntitlementType
}

export function getUpsellTriggers(entitlements: EntitlementWithAmount[]): UpsellTrigger[] {
  const now = new Date().toISOString()
  const active = entitlements.filter(e => e.valid_until > now)
  const tier = getHighestTier(active)
  const triggers: UpsellTrigger[] = []

  const matchPassCount = active.filter(e => e.entitlement_type === 'match_pass').length
  const matchSpendCents = active
    .filter(e => e.entitlement_type === 'match_pass')
    .reduce((s, e) => s + e.amount_paid_cents, 0)

  // Match Pass × 3 → Season Pass (v2 mainstream upsell)
  if (
    matchPassCount >= 3
    && tier !== 'season_pass'
    && tier !== 'tournament_pass'
    && tier !== 'scout_pass'
  ) {
    const spent = (matchSpendCents / 100).toFixed(2)
    triggers.push({
      condition: 'match_pass_count_3',
      message: `You've spent $${spent} on match passes. Season Pass = ALL matches for $17.99/mo or $149/yr.`,
      targetPass: 'season_pass',
    })
  }

  // Tournament Pass holder → Season Pass (post-cutover continuity)
  if (tier === 'tournament_pass') {
    triggers.push({
      condition: 'tournament_holder_to_season',
      message: 'Tournament Pass ends 2026-07-25. Continue year-round coverage with Season Pass — Annual saves ~31%.',
      targetPass: 'season_pass',
    })
  }

  // Season Pass holder → Scout Pass
  if (tier === 'season_pass') {
    triggers.push({
      condition: 'season_holder_to_scout',
      message: 'Want live edge alerts and ROI tracking? Scout Pass Solo unlocks the full signal stack.',
      targetPass: 'scout_pass',
    })
  }

  return triggers
}
