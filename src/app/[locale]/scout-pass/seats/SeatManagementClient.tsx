'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useEntitlements } from '@/hooks/useEntitlements'
import GlassCard from '@/components/ui/GlassCard'
import SeatManagementPanel from '@/components/scout-pass/SeatManagementPanel'

export default function SeatManagementClient() {
  const t = useTranslations('seatManagement')
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const { entitlements, loading: entLoading } = useEntitlements()

  useEffect(() => {
    if (authLoading) return
    if (!user) router.replace('/auth/login?next=/scout-pass/seats')
  }, [authLoading, user, router])

  if (authLoading || entLoading) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="h-10 w-64 bg-white/[0.04] rounded-lg animate-pulse mb-6" />
        <div className="h-32 bg-white/[0.02] rounded-2xl animate-pulse" />
      </main>
    )
  }
  if (!user) return null

  const hasMultiSeat = entitlements.some(
    (e) => !e.shared_via_seat && (e.max_seats ?? 1) > 1,
  )

  if (!hasMultiSeat) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-24" data-testid="seat-management-upsell">
        <GlassCard className="p-10 text-center">
          <h1 className="font-headline text-2xl text-on-surface mb-3">
            {t('upsellHeading')}
          </h1>
          <p className="text-on-surface-variant mb-6">{t('upsellDescription')}</p>
          <Link
            href="/pricing?highlight=scout_pass"
            className="inline-block px-6 py-3 rounded-full bg-tertiary text-on-tertiary font-label text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity"
          >
            {t('upsellCta')} &rarr;
          </Link>
        </GlassCard>
      </main>
    )
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-12 md:py-16" data-testid="seat-management-page">
      <header className="mb-8 md:mb-10">
        <div className="flex items-center gap-2 mb-3">
          <Link
            href="/scout-pass"
            className="text-xs font-label uppercase tracking-widest text-on-surface-variant hover:text-on-surface transition-colors"
          >
            &larr; {t('backToDashboard')}
          </Link>
        </div>
        <h1 className="font-headline text-3xl md:text-4xl font-bold text-on-surface tracking-tight">
          {t('heading')}
        </h1>
        <p className="text-on-surface-variant text-sm md:text-base mt-2 max-w-2xl">
          {t('subheading')}
        </p>
      </header>

      <SeatManagementPanel />
    </main>
  )
}
