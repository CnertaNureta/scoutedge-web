'use client'

import { useTranslations } from 'next-intl'
import { PASS_SKUS } from '@/lib/entitlements/pricing'
import {
  CardBadge,
  CtaButton,
  FeatureLine,
  PriceDisplay,
  monthlyEquivalentFromAnnual,
} from './cardPrimitives'
import type { AuthSession, BillingChoice, MaybeUser } from '../pricingTypes'

interface ScoutSoloCardProps {
  billing: BillingChoice
  owned: boolean
  user: MaybeUser
  session: AuthSession | null
}

const FEATURE_KEYS = [
  'scoutPass.feature1',
  'scoutPass.feature2',
  'scoutPass.feature3',
  'scoutPass.feature4',
  'scoutPass.feature5',
  'scoutPass.feature6',
  'scoutPass.feature7',
] as const

/**
 * Middle "recommended" card — Scout Pass Solo.
 * Visually the focal point in both pre- and post-cutover ladders.
 */
export default function ScoutSoloCard({
  billing,
  owned,
  user,
  session,
}: ScoutSoloCardProps) {
  const t = useTranslations('pricingTiers')
  const tPeriod = useTranslations('pricingTiers.billingPeriod')

  const sku =
    billing === 'annual'
      ? PASS_SKUS.scout_pass_solo_annual
      : PASS_SKUS.scout_pass_solo_monthly

  const monthlyEquivalent =
    billing === 'annual'
      ? tPeriod('equivPerMonth', { price: monthlyEquivalentFromAnnual(sku.priceCents) })
      : undefined

  const periodSuffix = billing === 'annual' ? tPeriod('annual') : tPeriod('monthly')

  return (
    <div
      data-testid="pricing-card-scout-solo"
      className="relative flex flex-col rounded-2xl border border-primary/40 bg-primary/[0.06] shadow-[0_0_80px_rgba(160,212,148,0.1)] p-7 md:p-8 xl:scale-[1.04] xl:z-10 ring-1 ring-primary/20 transition-all"
    >
      <CardBadge label={t('badgeBestValue')} variant="recommended" />

      <div className="mb-5">
        <h3 className="font-headline text-xl font-bold text-on-surface mb-1">
          {t('scoutPassSolo.label')}
        </h3>
        <PriceDisplay
          sku={sku}
          periodSuffix={periodSuffix}
          monthlyEquivalent={monthlyEquivalent}
          highlight
        />
        <p className="text-tertiary text-[11px] font-label uppercase tracking-widest font-semibold mt-2">
          {t('scoutPassSolo.seatBadge')}
        </p>
        <p className="text-on-surface-variant text-xs mt-3 leading-relaxed">
          {t('scoutPassSolo.tagline')}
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
        label={t('getPass', { label: t('scoutPassSolo.label') })}
        activeLabel={t('active')}
        signUpLabel={t('signUp')}
        variant="recommended"
        testId="pricing-cta-scout-solo"
      />
    </div>
  )
}
