import { PASS_SKUS, type PassSkuId, type PassSku } from './entitlements/pricing'

/**
 * Date when the v2 pricing ladder takes over the public pricing page.
 * Before this date: render Tournament Pass + Scout Pass (one-time, pre-cutover ladder).
 * On/after this date: render Season Pass + Scout Pass Solo/Studio/Syndicate (subscription ladder).
 *
 * 2026-07-26 = day after the 2026 World Cup final on 2026-07-25.
 */
export const PRICING_V2_ACTIVATION = new Date('2026-07-26T00:00:00Z')

export type PricingLadder = 'tournament' | 'season'

export function pricingLadder(now: Date = new Date()): PricingLadder {
  // URL query override (`?ladder=season|tournament`) — convenience for QA/Playwright.
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('ladder')
    if (q === 'tournament' || q === 'season') return q
  }
  const override = process.env.NEXT_PUBLIC_PRICING_LADDER as PricingLadder | undefined
  if (override === 'tournament' || override === 'season') return override
  return now < PRICING_V2_ACTIVATION ? 'tournament' : 'season'
}

/**
 * SKUs offered for sale on the public pricing page, in display order, given the active ladder.
 * Legacy SKUs (Team Pass, Tournament Pass post-cutover) are excluded — existing entitlements
 * are still honored by `hasAccess()` but cannot be purchased.
 */
export function ladderSkus(ladder: PricingLadder = pricingLadder()): PassSku[] {
  if (ladder === 'tournament') {
    return ladderIds([
      'match_pass',
      'tournament_pass',
      'scout_pass_solo_monthly',
      'scout_pass_solo_annual',
      'scout_pass_studio_monthly',
      'scout_pass_studio_annual',
      'scout_pass_syndicate_monthly',
      'scout_pass_syndicate_annual',
    ])
  }
  return ladderIds([
    'match_pass',
    'season_pass_monthly',
    'season_pass_annual',
    'scout_pass_solo_monthly',
    'scout_pass_solo_annual',
    'scout_pass_studio_monthly',
    'scout_pass_studio_annual',
    'scout_pass_syndicate_monthly',
    'scout_pass_syndicate_annual',
  ])
}

function ladderIds(ids: PassSkuId[]): PassSku[] {
  return ids.map(id => PASS_SKUS[id]).filter(Boolean)
}
