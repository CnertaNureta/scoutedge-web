'use client'

import { useTranslations } from 'next-intl'
import NextLink from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { PASS_SKUS } from '@/lib/entitlements/pricing'
import { formatPriceCents } from './cards/cardPrimitives'

/**
 * Compact "secondary commitment" chips shown above the 3 main cards.
 * They keep low-intent visitors in the funnel without re-introducing the
 * 9-SKU decision-paralysis grid.
 *
 * Match Pass: always rendered (one-time, 48h unlock).
 * Weekend Pass: only rendered if a SKU id exists in PASS_SKUS — at the time
 *   of writing it does not, so the chip is a TODO until product ships the SKU.
 */
export default function PricingChips() {
  const t = useTranslations('pricingTiers.chips')
  const { user, session } = useAuth()
  const match = PASS_SKUS.match_pass

  // TODO(pricing-v3): wire Weekend Pass chip once `weekend_pass` SKU lands in
  // PASS_SKUS. Intentionally not invented here — adding a fake id would break
  // the Stripe price-id check in scripts/verify.sh.
  const weekend = undefined

  async function handleMatchPassCheckout() {
    if (!session?.access_token) return
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ sku: match.id }),
      })
      const data: unknown = await res.json()
      if (isUrl(data)) window.location.href = data.url
    } catch {
      // see cardPrimitives — silent client failure, server logs are the source.
    }
  }

  const matchLabel = t('matchPass', {
    price: formatPriceCents(match.priceCents),
  })

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {user && session ? (
        <button
          type="button"
          data-testid="pricing-chip-match-pass"
          onClick={() => {
            void handleMatchPassCheckout()
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs text-on-surface hover:bg-white/[0.08] transition-colors"
        >
          <span aria-hidden="true">⚡</span>
          {matchLabel}
          <span aria-hidden="true">→</span>
        </button>
      ) : (
        <NextLink
          href="/auth/register"
          data-testid="pricing-chip-match-pass"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs text-on-surface hover:bg-white/[0.08] transition-colors"
        >
          <span aria-hidden="true">⚡</span>
          {matchLabel}
          <span aria-hidden="true">→</span>
        </NextLink>
      )}

      {weekend && (
        <NextLink
          href="/pricing"
          data-testid="pricing-chip-weekend-pass"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-2 text-xs text-on-surface hover:bg-white/[0.08] transition-colors"
        >
          {t('weekendPass')}
        </NextLink>
      )}
    </div>
  )
}

function isUrl(value: unknown): value is { url: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'url' in value &&
    typeof (value as { url: unknown }).url === 'string'
  )
}
