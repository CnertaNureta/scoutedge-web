'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/AuthContext'
import { useEntitlements } from '@/hooks/useEntitlements'
import { Link } from '@/i18n/navigation'
import { PASS_SKUS, type PassSku, type PassSkuId } from '@/lib/entitlements/pricing'
import NextLink from 'next/link'

type ScoutTier = 'solo' | 'studio' | 'syndicate'
type BillingChoice = 'monthly' | 'annual'

const SCOUT_SKUS: Record<ScoutTier, { monthly: PassSkuId; annual: PassSkuId; seats: number }> = {
  solo:      { monthly: 'scout_pass_solo_monthly',      annual: 'scout_pass_solo_annual',      seats: 1 },
  studio:    { monthly: 'scout_pass_studio_monthly',    annual: 'scout_pass_studio_annual',    seats: 3 },
  syndicate: { monthly: 'scout_pass_syndicate_monthly', annual: 'scout_pass_syndicate_annual', seats: 10 },
}

export default function SeasonLadder() {
  const t = useTranslations('pricingTiers')
  const tToggle = useTranslations('pricingTiers.billingToggle')
  const { user, session } = useAuth()
  const { tier } = useEntitlements()

  const [billing, setBilling] = useState<BillingChoice>('annual')
  const [scoutTier, setScoutTier] = useState<ScoutTier>('solo')

  const seasonSku = PASS_SKUS[billing === 'annual' ? 'season_pass_annual' : 'season_pass_monthly']
  const scoutSku = PASS_SKUS[SCOUT_SKUS[scoutTier][billing]]
  const matchSku = PASS_SKUS.match_pass

  const annualSavingsPct = useMemo(() => savingsPct(PASS_SKUS.season_pass_monthly, PASS_SKUS.season_pass_annual), [])

  return (
    <section className="max-w-6xl mx-auto px-4 pb-20">
      <div className="flex justify-center mb-8">
        <BillingToggle
          billing={billing}
          onChange={setBilling}
          monthlyLabel={tToggle('monthly')}
          annualLabel={tToggle('annual')}
          savingsLabel={tToggle('savePct', { pct: annualSavingsPct })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 xl:gap-6 items-stretch">
        <FreeTierCard />

        <SkuCard
          sku={matchSku}
          title={t('matchPass.label')}
          tagline={t('matchPass.tagline')}
          features={['matchPass.feature1', 'matchPass.feature2', 'matchPass.feature3', 'matchPass.feature4', 'matchPass.feature5'].map(k => t(k))}
          billing={billing}
          owned={tier === 'match_pass'}
          session={session}
          user={user}
          ctaLabel={t('getPass', { label: t('matchPass.label') })}
          showSeats={false}
        />

        <SkuCard
          sku={seasonSku}
          title={t('seasonPass.label')}
          tagline={t('seasonPass.tagline')}
          features={['seasonPass.feature1', 'seasonPass.feature2', 'seasonPass.feature3', 'seasonPass.feature4', 'seasonPass.feature5'].map(k => t(k))}
          billing={billing}
          owned={tier === 'season_pass' || tier === 'scout_pass'}
          session={session}
          user={user}
          ctaLabel={t('getPass', { label: t('seasonPass.label') })}
          highlight
          badge={t('badgeBestValue')}
          showSeats={false}
        />

        <ScoutCard
          billing={billing}
          scoutTier={scoutTier}
          onScoutTierChange={setScoutTier}
          sku={scoutSku}
          owned={tier === 'scout_pass'}
          session={session}
          user={user}
        />
      </div>
    </section>
  )
}

function BillingToggle({
  billing,
  onChange,
  monthlyLabel,
  annualLabel,
  savingsLabel,
}: {
  billing: BillingChoice
  onChange: (b: BillingChoice) => void
  monthlyLabel: string
  annualLabel: string
  savingsLabel: string
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.02] p-1">
      <button
        type="button"
        onClick={() => onChange('monthly')}
        aria-pressed={billing === 'monthly'}
        data-testid="billing-toggle-monthly"
        className={`px-5 py-2 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-colors ${
          billing === 'monthly' ? 'bg-white/[0.1] text-on-surface' : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        {monthlyLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange('annual')}
        aria-pressed={billing === 'annual'}
        data-testid="billing-toggle-annual"
        className={`px-5 py-2 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2 ${
          billing === 'annual' ? 'bg-primary/15 text-primary' : 'text-on-surface-variant hover:text-on-surface'
        }`}
      >
        {annualLabel}
        <span className="rounded-full bg-primary/20 text-primary px-2 py-0.5 text-[10px] tracking-wide">
          {savingsLabel}
        </span>
      </button>
    </div>
  )
}

function ScoutCard({
  billing,
  scoutTier,
  onScoutTierChange,
  sku,
  owned,
  session,
  user,
}: {
  billing: BillingChoice
  scoutTier: ScoutTier
  onScoutTierChange: (t: ScoutTier) => void
  sku: PassSku
  owned: boolean
  session: { access_token: string } | null
  user: unknown
}) {
  const t = useTranslations('pricingTiers')
  const seatsLabel = t('seats', { count: sku.seats })
  const tierKey = scoutTier === 'solo' ? 'scoutPassSolo' : scoutTier === 'studio' ? 'scoutPassStudio' : 'scoutPassSyndicate'

  return (
    <div className="relative flex flex-col rounded-2xl border border-tertiary/30 bg-tertiary/[0.04] p-6 transition-all">
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap bg-tertiary/20 text-tertiary border border-tertiary/30">
        {t('badgeForProfessionals')}
      </div>

      <SeatPicker selected={scoutTier} onChange={onScoutTierChange} />

      <div className="mt-4 mb-5">
        <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{t(`${tierKey}.label`)}</h3>
        <PriceDisplay sku={sku} billing={billing} />
        <p className="text-tertiary text-[11px] font-label uppercase tracking-widest font-semibold mt-1.5">{seatsLabel}</p>
        <p className="text-on-surface-variant text-xs mt-1.5 leading-relaxed">{t(`${tierKey}.tagline`)}</p>
      </div>

      <ul className="flex-1 space-y-2.5 mb-6">
        {['scoutPass.feature1', 'scoutPass.feature2', 'scoutPass.feature3', 'scoutPass.feature4', 'scoutPass.feature5', 'scoutPass.feature6', 'scoutPass.feature7']
          .map(k => <FeatureLine key={k} label={t(k)} />)}
      </ul>

      <CheckoutAction owned={owned} session={session} user={user} sku={sku} label={t('getPass', { label: t(`${tierKey}.label`) })} highlight />
    </div>
  )
}

function SeatPicker({ selected, onChange }: { selected: ScoutTier; onChange: (t: ScoutTier) => void }) {
  const t = useTranslations('pricingTiers')
  const tiers: { key: ScoutTier; label: string }[] = [
    { key: 'solo', label: t('scoutPassSolo.seatBadge') },
    { key: 'studio', label: t('scoutPassStudio.seatBadge') },
    { key: 'syndicate', label: t('scoutPassSyndicate.seatBadge') },
  ]
  return (
    <div className="grid grid-cols-3 gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
      {tiers.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          aria-pressed={selected === key}
          data-testid={`seat-picker-${key}`}
          className={`py-1.5 rounded-full font-label text-[10px] font-bold uppercase tracking-widest transition-colors ${
            selected === key ? 'bg-tertiary/20 text-tertiary' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function SkuCard({
  sku,
  title,
  tagline,
  features,
  billing,
  owned,
  session,
  user,
  ctaLabel,
  highlight,
  badge,
  showSeats,
}: {
  sku: PassSku
  title: string
  tagline: string
  features: string[]
  billing: BillingChoice
  owned: boolean
  session: { access_token: string } | null
  user: unknown
  ctaLabel: string
  highlight?: boolean
  badge?: string
  showSeats: boolean
}) {
  return (
    <div className={`relative flex flex-col rounded-2xl border transition-all ${
      highlight
        ? 'border-primary/40 bg-primary/[0.06] shadow-[0_0_80px_rgba(160,212,148,0.1)] p-7 md:p-8 xl:scale-[1.02] xl:z-10 ring-1 ring-primary/20'
        : 'border-white/[0.08] bg-white/[0.02] p-6'
    }`}>
      {badge && (
        <div className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${
          highlight ? 'bg-primary text-on-primary shadow-[0_4px_20px_rgba(160,212,148,0.4)]' : 'bg-tertiary/20 text-tertiary border border-tertiary/20'
        }`}>{badge}</div>
      )}

      <div className="mb-5">
        <h3 className={`font-headline font-bold text-on-surface mb-1 ${highlight ? 'text-xl' : 'text-lg'}`}>{title}</h3>
        <PriceDisplay sku={sku} billing={billing} highlight={highlight} />
        {showSeats && (
          <p className="text-on-surface-variant/80 text-[11px] mt-1.5">{sku.seats} seat{sku.seats > 1 ? 's' : ''}</p>
        )}
        <p className="text-on-surface-variant text-xs mt-1.5 leading-relaxed">{tagline}</p>
      </div>

      <ul className="flex-1 space-y-2.5 mb-6">
        {features.map((label, i) => <FeatureLine key={i} label={label} />)}
      </ul>

      <CheckoutAction owned={owned} session={session} user={user} sku={sku} label={ctaLabel} highlight={highlight} />
    </div>
  )
}

function PriceDisplay({ sku, billing, highlight }: { sku: PassSku; billing: BillingChoice; highlight?: boolean }) {
  const t = useTranslations('pricingTiers')
  const isAnnual = sku.billingPeriod === 'annual'
  const isMonthly = sku.billingPeriod === 'monthly'
  const isOneTime = sku.billingPeriod === 'one_time'

  const display = formatPrice(sku.priceCents)
  const monthlyEquivalent = isAnnual ? (sku.priceCents / 12 / 100).toFixed(2) : null

  return (
    <div className="flex items-baseline gap-1">
      <span className={`font-headline font-bold text-on-surface ${highlight ? 'text-4xl' : 'text-3xl'}`}>${display}</span>
      <span className="text-on-surface-variant text-xs">
        {isOneTime && t('billingPeriod.oneTime')}
        {isMonthly && billing === 'monthly' && t('billingPeriod.monthly')}
        {isAnnual && billing === 'annual' && (
          <>
            {t('billingPeriod.annual')}
            {monthlyEquivalent && <span className="ml-1 text-on-surface-variant/70">· {t('billingPeriod.equivPerMonth', { price: monthlyEquivalent })}</span>}
          </>
        )}
      </span>
    </div>
  )
}

function CheckoutAction({
  owned,
  session,
  user,
  sku,
  label,
  highlight,
}: {
  owned: boolean
  session: { access_token: string } | null
  user: unknown
  sku: PassSku
  label: string
  highlight?: boolean
}) {
  const t = useTranslations('pricingTiers')

  async function handleCheckout() {
    if (!session?.access_token) return
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ sku: sku.id }),
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  if (owned) {
    return (
      <div className="text-center text-primary font-label text-xs font-bold uppercase tracking-widest py-3">{t('active')}</div>
    )
  }

  if (user) {
    return (
      <button
        type="button"
        onClick={handleCheckout}
        data-testid={`checkout-${sku.id}`}
        className={`w-full py-3 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-opacity hover:opacity-90 ${
          highlight ? 'bg-primary text-on-primary' : 'bg-white/[0.08] text-on-surface border border-white/[0.12] hover:bg-white/[0.12]'
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <NextLink
      href="/auth/register"
      className={`block w-full text-center py-3 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-opacity hover:opacity-90 ${
        highlight ? 'bg-primary text-on-primary' : 'bg-white/[0.08] text-on-surface border border-white/[0.12] hover:bg-white/[0.12]'
      }`}
    >
      {t('signUp')}
    </NextLink>
  )
}

function FreeTierCard() {
  const t = useTranslations('pricingTiers.freeTier')
  return (
    <div className="relative flex flex-col rounded-2xl border border-white/[0.06] bg-white/[0.015] p-6">
      <div className="mb-5">
        <h3 className="font-headline text-lg font-bold text-on-surface mb-1">{t('label')}</h3>
        <div className="flex items-baseline gap-1">
          <span className="font-headline text-3xl font-bold text-on-surface">{t('price')}</span>
        </div>
        <p className="text-on-surface-variant text-xs mt-1.5 leading-relaxed">{t('description')}</p>
      </div>
      <ul className="flex-1 space-y-2.5 mb-6">
        <FeatureLine label={t('feature1')} />
        <FeatureLine label={t('feature2')} />
        <FeatureLine label={t('feature3')} />
      </ul>
      <Link
        href="/predictions"
        className="block w-full text-center py-3 rounded-full font-label text-xs font-bold uppercase tracking-widest bg-white/[0.06] text-on-surface border border-white/[0.1] hover:bg-white/[0.1] transition-colors"
      >
        {t('cta')} &rarr;
      </Link>
    </div>
  )
}

function FeatureLine({ label }: { label: string }) {
  return (
    <li className="flex items-start gap-2 text-sm text-on-surface-variant">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-primary mt-0.5 shrink-0">
        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {label}
    </li>
  )
}

function formatPrice(cents: number): string {
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)
}

function savingsPct(monthly: PassSku, annual: PassSku): number {
  const monthlyAnnualized = monthly.priceCents * 12
  const saved = monthlyAnnualized - annual.priceCents
  return Math.round((saved / monthlyAnnualized) * 100)
}
