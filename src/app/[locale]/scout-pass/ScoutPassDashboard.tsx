'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useEntitlements } from '@/hooks/useEntitlements'
import type { Entitlement } from '@/lib/entitlements'
import GlassCard from '@/components/ui/GlassCard'
import SignalsTab from '@/components/scout-pass/SignalsTab'
import RoiTab from '@/components/scout-pass/RoiTab'
import AlertSettingsTab from '@/components/scout-pass/AlertSettingsTab'
import NextLink from 'next/link'

interface Props {
  locale: string
}

const TABS = ['signals', 'roi', 'settings'] as const
type Tab = (typeof TABS)[number]

export default function ScoutPassDashboard({ locale }: Props) {
  void locale
  const t = useTranslations('scoutPassDashboard')
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { tier, entitlements, loading: entLoading } = useEntitlements()
  const hasMultiSeatPlan = entitlements.some(
    (e: Entitlement) => !e.shared_via_seat && (e.max_seats ?? 1) > 1,
  )
  const [activeTab, setActiveTab] = useState<Tab>('signals')

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.replace('/auth/login?next=/scout-pass')
    }
  }, [authLoading, user, router])

  if (authLoading || entLoading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="h-10 w-64 bg-white/[0.04] rounded-lg animate-pulse mb-6" />
        <div className="h-5 w-96 bg-white/[0.03] rounded animate-pulse mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 bg-white/[0.02] rounded-2xl animate-pulse" />
          ))}
        </div>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-24">
        <GlassCard className="p-10 text-center">
          <h1 className="font-headline text-2xl text-on-surface mb-3">
            {t('signInRequiredHeading')}
          </h1>
          <p className="text-on-surface-variant mb-6">
            {t('signInRequiredDescription')}
          </p>
          <NextLink
            href="/auth/login?next=/scout-pass"
            className="inline-block px-6 py-3 rounded-full bg-primary text-on-primary font-label text-xs font-bold uppercase tracking-widest hover:brightness-110 transition-all"
          >
            {t('signInButton')}
          </NextLink>
        </GlassCard>
      </main>
    )
  }

  if (tier !== 'scout_pass') {
    return (
      <main className="max-w-3xl mx-auto px-4 py-24" data-testid="scout-pass-upsell">
        <div className="relative rounded-2xl border border-tertiary/30 bg-gradient-to-br from-tertiary/[0.06] via-transparent to-tertiary/[0.02] p-10">
          <span className="inline-flex rounded-full bg-tertiary/15 border border-tertiary/30 px-3 py-1 mb-5 text-tertiary font-label text-[10px] font-bold uppercase tracking-[0.2em]">
            $199 · Scout Pass
          </span>
          <h1 className="font-headline text-3xl md:text-4xl font-bold text-on-surface uppercase tracking-tight mb-4">
            {t('upsellHeading')}
          </h1>
          <p className="text-on-surface-variant text-base leading-relaxed mb-7 max-w-xl">
            {t('upsellDescription')}
          </p>
          <Link
            href="/pricing?highlight=scout_pass"
            className="inline-block px-6 py-3 rounded-full bg-tertiary text-on-tertiary font-label text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity"
            data-testid="scout-pass-upsell-cta"
          >
            {t('upsellCta')} &rarr;
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-12 md:py-16">
      <header className="mb-8 md:mb-10">
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex rounded-full bg-tertiary/15 border border-tertiary/30 px-3 py-1 text-tertiary font-label text-[10px] font-bold uppercase tracking-[0.2em]">
            Scout Pass · Active
          </span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-headline text-3xl md:text-4xl font-bold text-on-surface tracking-tight">
              {t('heading')}
            </h1>
            <p className="text-on-surface-variant text-sm md:text-base mt-2 max-w-2xl">
              {t('subheading')}
            </p>
          </div>
          {hasMultiSeatPlan && (
            <Link
              href="/scout-pass/seats"
              data-testid="scout-pass-manage-seats-link"
              className="px-4 py-2 rounded-full border border-white/[0.08] bg-white/[0.04] text-on-surface font-label text-xs font-bold uppercase tracking-widest hover:bg-white/[0.08] transition"
            >
              {t('manageSeatsLink')}
            </Link>
          )}
        </div>
      </header>

      <div
        role="tablist"
        aria-label={t('heading')}
        className="flex gap-1 border-b border-white/[0.06] mb-8"
      >
        {TABS.map((tab) => {
          const labelKey =
            tab === 'signals' ? 'tabSignals' : tab === 'roi' ? 'tabRoi' : 'tabAlertSettings'
          const isActive = activeTab === tab
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`scout-pass-panel-${tab}`}
              id={`scout-pass-tab-${tab}`}
              tabIndex={isActive ? 0 : -1}
              data-testid={`scout-pass-tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`relative px-5 py-3 font-label text-xs font-bold uppercase tracking-widest transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {t(labelKey)}
              {isActive && (
                <span
                  aria-hidden
                  className="absolute left-2 right-2 -bottom-px h-[2px] bg-primary rounded-full"
                />
              )}
            </button>
          )
        })}
      </div>

      <section
        role="tabpanel"
        id="scout-pass-panel-signals"
        aria-labelledby="scout-pass-tab-signals"
        hidden={activeTab !== 'signals'}
      >
        {activeTab === 'signals' && <SignalsTab />}
      </section>
      <section
        role="tabpanel"
        id="scout-pass-panel-roi"
        aria-labelledby="scout-pass-tab-roi"
        hidden={activeTab !== 'roi'}
      >
        {activeTab === 'roi' && <RoiTab />}
      </section>
      <section
        role="tabpanel"
        id="scout-pass-panel-settings"
        aria-labelledby="scout-pass-tab-settings"
        hidden={activeTab !== 'settings'}
      >
        {activeTab === 'settings' && <AlertSettingsTab />}
      </section>
    </main>
  )
}
