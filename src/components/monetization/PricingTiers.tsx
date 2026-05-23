'use client'

import { useEffect, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/AuthContext'
import { useEntitlements } from '@/hooks/useEntitlements'
import {
  PRICING_V2_ACTIVATION,
  pricingLadder,
  type PricingLadder,
} from '@/lib/pricing-config'
import { PASS_SKUS } from '@/lib/entitlements/pricing'
import { Link } from '@/i18n/navigation'
import PricingBillingToggle from './PricingBillingToggle'
import PricingChips from './PricingChips'
import PricingComparisonTable from './PricingComparisonTable'
import TournamentPassCard from './cards/TournamentPassCard'
import SeasonPassCard from './cards/SeasonPassCard'
import ScoutSoloCard from './cards/ScoutSoloCard'
import ScoutTeamCard from './cards/ScoutTeamCard'
import type { BillingChoice, TeamSeatChoice } from './pricingTypes'

/**
 * Three-card pricing layout (CRO refactor — replaces the prior 4-card retail
 * grid + Pro panel that surfaced up to 9 SKUs at once).
 *
 * Layout is identical across both ladders; only Card 1 swaps:
 *   Pre-cutover (tournament): Tournament Pass · Scout Solo · Scout Team
 *   Post-cutover (season):    Season Pass     · Scout Solo · Scout Team
 *
 * Ladder selection is delegated to `pricingLadder()` which honors:
 *   1. URL `?ladder=tournament|season` (QA / Playwright)
 *   2. NEXT_PUBLIC_PRICING_LADDER env override (preview envs)
 *   3. PRICING_V2_ACTIVATION date gate (default)
 *
 * No feature-flag platform is introduced — this is the same three-tier
 * override pattern documented in CLAUDE.md.
 */
export default function PricingTiers() {
  const t = useTranslations('pricingTiers')
  const tToggle = useTranslations('pricingTiers.billingToggle')
  const tCompare = useTranslations('pricingTiers.compare')
  const tEnterprise = useTranslations('pricingTiers.enterprise')

  const { user, session } = useAuth()
  const { tier } = useEntitlements()

  // Annual is the visual default — the anchor is the discount.
  const [billing, setBilling] = useState<BillingChoice>('annual')
  const [seats, setSeats] = useState<TeamSeatChoice>(3)

  // Ladder must agree between SSR and the first client render to avoid a
  // hydration mismatch. `pricingLadder()` reads `window.location.search` for
  // the `?ladder=` QA/Playwright override; that path is window-only and
  // therefore not safe to use during the initial render. We seed `ladder`
  // with the date-based result (deterministic on server and client) and let
  // an effect upgrade to the URL override after mount.
  const ladderFromDateOnly = useMemo<PricingLadder>(() => {
    const env = process.env.NEXT_PUBLIC_PRICING_LADDER as PricingLadder | undefined
    if (env === 'tournament' || env === 'season') return env
    return new Date() < PRICING_V2_ACTIVATION ? 'tournament' : 'season'
  }, [])
  const [ladder, setLadder] = useState<PricingLadder>(ladderFromDateOnly)

  useEffect(() => {
    const next = pricingLadder()
    if (next !== ladder) setLadder(next)
    // Ladder choice does not change mid-session — QA override is set once at
    // navigation time, env var at build time, date gate at midnight UTC.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const annualSavingsPct = useMemo(
    () =>
      computeSavingsPct(
        PASS_SKUS.scout_pass_solo_monthly.priceCents,
        PASS_SKUS.scout_pass_solo_annual.priceCents,
      ),
    [],
  )

  // Ownership flags — kept conservative so the "Active" pill renders any time
  // the user already has equal-or-greater entitlement.
  const ownsTournament = tier === 'tournament_pass' || tier === 'scout_pass'
  const ownsSeason = tier === 'season_pass' || tier === 'scout_pass'
  const ownsScout = tier === 'scout_pass'

  return (
    <section className="max-w-6xl mx-auto px-4 pb-20">
      <div className="flex flex-col items-center gap-5 mb-10">
        <PricingChips />
        <PricingBillingToggle
          billing={billing}
          onChange={setBilling}
          monthlyLabel={tToggle('monthly')}
          annualLabel={tToggle('annual')}
          savingsLabel={tToggle('savePct', { pct: annualSavingsPct })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
        {ladder === 'tournament' ? (
          <TournamentPassCard
            owned={ownsTournament}
            user={user}
            session={session}
          />
        ) : (
          <SeasonPassCard
            billing={billing}
            owned={ownsSeason}
            user={user}
            session={session}
          />
        )}

        <ScoutSoloCard
          billing={billing}
          owned={ownsScout}
          user={user}
          session={session}
        />

        <ScoutTeamCard
          billing={billing}
          seats={seats}
          onSeatsChange={setSeats}
          owned={ownsScout}
          user={user}
          session={session}
        />
      </div>

      <section
        id="compare"
        className="mt-16 scroll-mt-24"
        aria-labelledby="pricing-compare-heading"
      >
        <h2
          id="pricing-compare-heading"
          className="font-headline text-xl font-bold text-on-surface text-center mb-2"
        >
          {tCompare('heading')}
        </h2>
        <p className="text-on-surface-variant text-sm text-center max-w-xl mx-auto mb-6">
          {tCompare('subheading')}
        </p>
        <PricingComparisonTable ladder={ladder} />
      </section>

      <div className="mt-12 text-center">
        <Link
          href="/contact?topic=scout-enterprise"
          data-testid="pricing-enterprise-cta"
          className="text-tertiary font-label text-xs font-bold uppercase tracking-widest hover:underline"
        >
          {tEnterprise('cta')} &rarr;
        </Link>
        <p className="text-on-surface-variant text-xs mt-2">
          {tEnterprise('subtitle')}
        </p>
      </div>

      <div className="mt-8 text-center">
        <p className="text-on-surface-variant text-sm mb-2">
          {t('buildingWithData')}
        </p>
        <Link
          href="/docs/api"
          className="text-primary font-label text-xs font-bold uppercase tracking-widest hover:underline"
        >
          {t('seeApiPlans')}
        </Link>
      </div>
    </section>
  )
}

function computeSavingsPct(monthlyCents: number, annualCents: number): number {
  const annualized = monthlyCents * 12
  if (annualized <= 0) return 0
  const saved = annualized - annualCents
  return Math.max(0, Math.round((saved / annualized) * 100))
}
