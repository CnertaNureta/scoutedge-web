'use client'

import { useTranslations } from 'next-intl'
import { PASS_SKUS } from '@/lib/entitlements/pricing'
import {
  CtaButton,
  FeatureLine,
  PriceDisplay,
  monthlyEquivalentFromAnnual,
} from './cardPrimitives'
import type { AuthSession, BillingChoice, MaybeUser } from '../pricingTypes'

interface SeasonPassCardProps {
  billing: BillingChoice
  owned: boolean
  user: MaybeUser
  session: AuthSession | null
}

const FEATURE_KEYS = [
  'seasonPass.feature1',
  'seasonPass.feature2',
  'seasonPass.feature3',
  'seasonPass.feature4',
  'seasonPass.feature5',
] as const

/**
 * Post-cutover (2026-07-26+) entry-level subscription.
 * Billing toggle (monthly / annual) switches the SKU lookup.
 */
export default function SeasonPassCard({
  billing,
  owned,
  user,
  session,
}: SeasonPassCardProps) {
  const t = useTranslations('pricingTiers')
  const tPeriod = useTranslations('pricingTiers.billingPeriod')

  const sku =
    billing === 'annual'
      ? PASS_SKUS.season_pass_annual
      : PASS_SKUS.season_pass_monthly

  const monthlyEquivalent =
    billing === 'annual'
      ? tPeriod('equivPerMonth', { price: monthlyEquivalentFromAnnual(sku.priceCents) })
      : undefined

  const periodSuffix = billing === 'annual' ? tPeriod('annual') : tPeriod('monthly')

  return (
    <div
      data-testid="pricing-card-season"
      className="relative flex flex-col rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 transition-all"
    >
      <div className="mb-5">
        <h3 className="font-headline text-lg font-bold text-on-surface mb-1">
          {t('seasonPass.label')}
        </h3>
        <PriceDisplay
          sku={sku}
          periodSuffix={periodSuffix}
          monthlyEquivalent={monthlyEquivalent}
        />
        <p className="text-on-surface-variant text-xs mt-3 leading-relaxed">
          {t('seasonPass.tagline')}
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
        label={t('getPass', { label: t('seasonPass.label') })}
        activeLabel={t('active')}
        signUpLabel={t('signUp')}
        variant="default"
        testId="pricing-cta-season"
      />
    </div>
  )
}
