'use client'

import { useTranslations } from 'next-intl'
import { PASS_SKUS } from '@/lib/entitlements/pricing'
import {
  CardBadge,
  CtaButton,
  FeatureLine,
  PriceDisplay,
} from './cardPrimitives'
import type { AuthSession, MaybeUser } from '../pricingTypes'

interface TournamentPassCardProps {
  owned: boolean
  user: MaybeUser
  session: AuthSession | null
}

const FEATURE_KEYS = [
  'tournamentPass.feature1',
  'tournamentPass.feature2',
  'tournamentPass.feature3',
  'tournamentPass.feature4',
  'tournamentPass.feature5',
  'tournamentPass.feature6',
  'tournamentPass.feature7',
  'tournamentPass.feature8',
  'tournamentPass.feature9',
] as const

/**
 * Pre-cutover (before 2026-07-26) hero card: one-time Tournament Pass.
 * Billing toggle does not apply — this is a one_time SKU.
 */
export default function TournamentPassCard({
  owned,
  user,
  session,
}: TournamentPassCardProps) {
  const t = useTranslations('pricingTiers')
  const sku = PASS_SKUS.tournament_pass

  return (
    <div
      data-testid="pricing-card-tournament"
      className="relative flex flex-col rounded-2xl border border-secondary/40 bg-gradient-to-b from-secondary/[0.08] to-secondary/[0.02] p-7 md:p-8 ring-1 ring-secondary/20"
    >
      <CardBadge label={t('badgeHero')} variant="hero" />

      <div className="mb-5">
        <h3 className="font-headline text-xl font-bold text-on-surface mb-1">
          {sku.label}
        </h3>
        <PriceDisplay
          sku={sku}
          periodSuffix={t('billingPeriod.oneTime')}
          highlight
        />
        <p className="text-secondary text-[11px] font-label uppercase tracking-widest font-semibold mt-3">
          {t('tournamentAnchor')} · {t('tournamentPaybackHint')}
        </p>
        <p className="text-on-surface-variant/80 text-[11px] mt-1">
          {t('tournamentSavings')}
        </p>
        <p className="text-on-surface-variant text-xs mt-3 leading-relaxed">
          {t('tournamentPass.tagline')}
        </p>
      </div>

      <ul className="flex-1 space-y-2.5 mb-6">
        {FEATURE_KEYS.map((key) => (
          <FeatureLine key={key} label={t(key)} />
        ))}
      </ul>

      <CtaButton
        owned={owned}
        user={user}
        session={session}
        skuId={sku.id}
        label={t('getPass', { label: sku.label })}
        activeLabel={t('active')}
        signUpLabel={t('signUp')}
        variant="default"
        testId="pricing-cta-tournament"
      />
    </div>
  )
}
