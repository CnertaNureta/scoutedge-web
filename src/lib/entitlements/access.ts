import {
  type ContentType,
  type Entitlement,
  type EntitlementType,
  type SubscriptionTier,
  SCOUT_ONLY_FEATURES,
  TIER_HIERARCHY,
} from './types'

function isActive(e: Entitlement, now: string): boolean {
  return e.valid_until > now
}

function hasTeamPass(entitlements: Entitlement[], teamSlug: string): boolean {
  return entitlements.some(e => e.entitlement_type === 'team_pass' && e.scope === teamSlug)
}

function hasScopedMatchAccess(entitlements: Entitlement[], scope: string): boolean {
  const hasMatchPass = entitlements.some(e => e.entitlement_type === 'match_pass' && e.scope === scope)
  if (hasMatchPass) return true

  const [homeTeamSlug, awayTeamSlug] = scope.split('-vs-')
  return [scope, homeTeamSlug, awayTeamSlug]
    .filter(Boolean)
    .some(teamSlug => hasTeamPass(entitlements, teamSlug))
}

export function hasAccess(
  entitlements: Entitlement[],
  contentType: ContentType,
  scope?: string,
): boolean {
  const now = new Date().toISOString()
  const active = entitlements.filter(e => isActive(e, now))

  if (active.some(e => e.entitlement_type === 'scout_pass')) return true

  if (SCOUT_ONLY_FEATURES.has(contentType)) return false

  // Season Pass and Tournament Pass both grant non-Scout content access.
  if (active.some(e => e.entitlement_type === 'season_pass' || e.entitlement_type === 'tournament_pass')) {
    return true
  }

  if (contentType === 'team' && scope) {
    return hasTeamPass(active, scope)
  }

  if ((contentType === 'match' || contentType === 'prediction') && scope) {
    return hasScopedMatchAccess(active, scope)
  }

  return false
}

export function getHighestTier(entitlements: Entitlement[]): SubscriptionTier {
  const now = new Date().toISOString()
  const active = entitlements.filter(e => isActive(e, now))

  if (active.length === 0) return 'free'

  let max = 0
  let maxType: EntitlementType = 'match_pass'

  for (const e of active) {
    const rank = TIER_HIERARCHY[e.entitlement_type] ?? 0
    if (rank > max) {
      max = rank
      maxType = e.entitlement_type
    }
  }

  return maxType
}

export function getUpgradeTarget(
  entitlements: Entitlement[],
  contentType: ContentType,
): EntitlementType {
  if (SCOUT_ONLY_FEATURES.has(contentType)) return 'scout_pass'

  const tier = getHighestTier(entitlements)

  if (contentType === 'match' && (tier === 'free' || tier === 'match_pass')) {
    return 'match_pass'
  }
  if (contentType === 'team' && (tier === 'free' || tier === 'match_pass')) {
    return 'team_pass'
  }

  // Default upgrade path in v2: Season Pass is the new mainstream tier above Match.
  if (tier === 'free' || tier === 'match_pass' || tier === 'team_pass') {
    return 'season_pass'
  }
  if (tier === 'tournament_pass' || tier === 'season_pass') {
    return 'scout_pass'
  }
  return 'scout_pass'
}
