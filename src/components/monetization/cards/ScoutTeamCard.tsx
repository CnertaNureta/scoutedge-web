'use client'

import { useTranslations } from 'next-intl'
import { PASS_SKUS, type PassSku, type PassSkuId } from '@/lib/entitlements/pricing'
import {
  CardBadge,
  CtaButton,
  FeatureLine,
  PriceDisplay,
  formatPriceCents,
  monthlyEquivalentFromAnnual,
} from './cardPrimitives'
import type {
  AuthSession,
  BillingChoice,
  MaybeUser,
  TeamSeatChoice,
} from '../pricingTypes'

interface ScoutTeamCardProps {
  billing: BillingChoice
  seats: TeamSeatChoice
  onSeatsChange: (next: TeamSeatChoice) => void
  owned: boolean
  user: MaybeUser
  session: AuthSession | null
}

const FEATURE_KEYS = [
  'scoutPass.feature1',
  'scoutPass.feature2',
  'scoutPass.feature4',
  'scoutPass.feature5',
  'scoutPass.feature6',
  'scoutPass.feature7',
] as const

/**
 * Map (seats, billing) → SKU id. We resolve directly out of PASS_SKUS so the
 * card stays correct regardless of `ladderSkus()` filtering (per spec — the
 * Team card always renders the same picker on every ladder).
 */
const SEAT_SKU_MAP: Record<TeamSeatChoice, Record<BillingChoice, PassSkuId>> = {
  3: {
    monthly: 'scout_pass_studio_monthly',
    annual: 'scout_pass_studio_annual',
  },
  10: {
    monthly: 'scout_pass_syndicate_monthly',
    annual: 'scout_pass_syndicate_annual',
  },
}

const SEAT_OPTIONS: readonly TeamSeatChoice[] = [3, 10] as const

export default function ScoutTeamCard({
  billing,
  seats,
  onSeatsChange,
  owned,
  user,
  session,
}: ScoutTeamCardProps) {
  const t = useTranslations('pricingTiers')
  const tPeriod = useTranslations('pricingTiers.billingPeriod')

  const skuId = SEAT_SKU_MAP[seats][billing]
  const sku: PassSku = PASS_SKUS[skuId]

  const monthlyEquivalent =
    billing === 'annual'
      ? tPeriod('equivPerMonth', { price: monthlyEquivalentFromAnnual(sku.priceCents) })
      : undefined

  const periodSuffix = billing === 'annual' ? tPeriod('annual') : tPeriod('monthly')

  // Per-seat math is "what each seat effectively costs at the current SKU's
  // total price, divided by seats". We compute against the live SKU so the
  // number is correct in both monthly and annual modes.
  const perSeatCents = Math.round(sku.priceCents / sku.seats)
  const perSeatLabel = t('perSeat', { price: formatPriceCents(perSeatCents) })

  const cardLabel =
    seats === 3 ? t('scoutPassStudio.label') : t('scoutPassSyndicate.label')

  return (
    <div
      data-testid="pricing-card-scout-team"
      className="relative flex flex-col rounded-2xl border border-tertiary/30 bg-tertiary/[0.04] p-7 transition-all"
    >
      <CardBadge label={t('badgeForProfessionals')} variant="pro" />

      <SeatPicker selected={seats} onChange={onSeatsChange} t={t} />

      <div className="mt-5 mb-5">
        <h3 className="font-headline text-lg font-bold text-on-surface mb-1">
          {cardLabel}
        </h3>
        <PriceDisplay
          sku={sku}
          periodSuffix={periodSuffix}
          monthlyEquivalent={monthlyEquivalent}
          subline={perSeatLabel}
        />
        <p className="text-tertiary text-[11px] font-label uppercase tracking-widest font-semibold mt-2">
          {t('seats', { count: sku.seats })}
        </p>
        <p className="text-on-surface-variant text-xs mt-3 leading-relaxed">
          {seats === 3
            ? t('scoutPassStudio.tagline')
            : t('scoutPassSyndicate.tagline')}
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
        label={t('getPass', { label: cardLabel })}
        activeLabel={t('active')}
        signUpLabel={t('signUp')}
        variant="default"
        testId="pricing-cta-scout-team"
      />
    </div>
  )
}

interface SeatPickerProps {
  selected: TeamSeatChoice
  onChange: (next: TeamSeatChoice) => void
  t: (key: string, values?: Record<string, string | number>) => string
}

function SeatPicker({ selected, onChange, t }: SeatPickerProps) {
  return (
    <div
      data-testid="pricing-seat-picker"
      role="radiogroup"
      aria-label={t('seatPickerLabel')}
      className="grid grid-cols-2 gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1"
    >
      {SEAT_OPTIONS.map((option) => {
        const isSelected = selected === option
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option)}
            data-testid={`pricing-seat-picker-${option}`}
            className={`py-1.5 rounded-full font-label text-[11px] font-bold uppercase tracking-widest transition-colors ${
              isSelected
                ? 'bg-tertiary/20 text-tertiary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {t('seats', { count: option })}
          </button>
        )
      })}
    </div>
  )
}
