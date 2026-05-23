'use client'

import NextLink from 'next/link'
import type { PassSku } from '@/lib/entitlements/pricing'
import type { AuthSession, MaybeUser } from '../pricingTypes'

/**
 * Visual primitives shared by every 3-card layout entry.
 * Keeping these centralized so the four cards stay visually consistent.
 */

interface FeatureLineProps {
  label: string
}

export function FeatureLine({ label }: FeatureLineProps) {
  return (
    <li className="flex items-start gap-2 text-sm text-on-surface-variant">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        className="text-primary mt-0.5 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M20 6L9 17L4 12"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{label}</span>
    </li>
  )
}

interface CardBadgeProps {
  label: string
  variant: 'recommended' | 'hero' | 'pro'
}

export function CardBadge({ label, variant }: CardBadgeProps) {
  const cls =
    variant === 'recommended'
      ? 'bg-primary text-on-primary shadow-[0_4px_20px_rgba(160,212,148,0.4)]'
      : variant === 'hero'
        ? 'bg-secondary/20 text-secondary border border-secondary/30'
        : 'bg-tertiary/20 text-tertiary border border-tertiary/20'

  return (
    <div
      className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${cls}`}
    >
      {label}
    </div>
  )
}

interface CtaButtonProps {
  owned: boolean
  user: MaybeUser
  session: AuthSession | null
  skuId: string
  label: string
  activeLabel: string
  signUpLabel: string
  variant: 'recommended' | 'default'
  testId?: string
}

/**
 * Tri-state checkout CTA:
 *   - owned → "Active" pill (no click)
 *   - logged-in → POST to /api/checkout with the SKU id
 *   - anonymous → NextLink to /auth/register
 *
 * Always posts the modern `{ sku }` payload (not legacy `passType`).
 */
export function CtaButton({
  owned,
  user,
  session,
  skuId,
  label,
  activeLabel,
  signUpLabel,
  variant,
  testId,
}: CtaButtonProps) {
  const baseCls =
    'w-full block text-center py-3 rounded-full font-label text-xs font-bold uppercase tracking-widest transition-opacity hover:opacity-90'
  const variantCls =
    variant === 'recommended'
      ? 'bg-primary text-on-primary'
      : 'bg-white/[0.08] text-on-surface border border-white/[0.12] hover:bg-white/[0.12]'

  if (owned) {
    return (
      <div className="text-center text-primary font-label text-xs font-bold uppercase tracking-widest py-3">
        {activeLabel}
      </div>
    )
  }

  if (user && session?.access_token) {
    const accessToken = session.access_token
    return (
      <button
        type="button"
        data-testid={testId}
        onClick={() => {
          void startCheckout(skuId, accessToken)
        }}
        className={`${baseCls} ${variantCls}`}
      >
        {label}
      </button>
    )
  }

  // Anonymous → sign-up. Distinct testid so checkout tests can't accidentally
  // assert on the auth-redirect path (which never hits /api/checkout).
  return (
    <NextLink
      href="/auth/register"
      data-testid={testId ? `${testId}-signup` : undefined}
      className={`${baseCls} ${variantCls}`}
    >
      {signUpLabel}
    </NextLink>
  )
}

async function startCheckout(skuId: string, accessToken: string): Promise<void> {
  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ sku: skuId }),
    })
    const data: unknown = await res.json()
    if (isCheckoutResponse(data) && data.url) {
      window.location.href = data.url
    }
  } catch {
    // Silent failure on client — server logs (via /api/checkout) are the source
    // of truth; user can retry. We deliberately avoid console.* in prod code.
  }
}

interface CheckoutResponse {
  url?: string
}

function isCheckoutResponse(value: unknown): value is CheckoutResponse {
  return typeof value === 'object' && value !== null && (!('url' in value) || typeof (value as { url: unknown }).url === 'string')
}

interface PriceProps {
  sku: PassSku
  /** When set, render the per-period suffix from this locale token. */
  periodSuffix?: string
  /** Optional smaller line under the price (e.g. "$33/seat"). */
  subline?: string
  /** Optional inline equivalent ("≈ $12.42/mo"). Hidden for one-time/monthly SKUs. */
  monthlyEquivalent?: string
  highlight?: boolean
}

export function PriceDisplay({
  sku,
  periodSuffix,
  subline,
  monthlyEquivalent,
  highlight,
}: PriceProps) {
  const display = formatPriceCents(sku.priceCents)
  return (
    <div>
      <div className="flex items-baseline gap-1">
        <span
          className={`font-headline font-bold text-on-surface ${highlight ? 'text-4xl' : 'text-3xl'}`}
        >
          ${display}
        </span>
        {periodSuffix && (
          <span className="text-on-surface-variant text-xs">{periodSuffix}</span>
        )}
        {monthlyEquivalent && (
          <span className="text-on-surface-variant/70 text-xs ml-1">
            · {monthlyEquivalent}
          </span>
        )}
      </div>
      {subline && (
        <p className="text-on-surface-variant/80 text-[11px] mt-1.5">{subline}</p>
      )}
    </div>
  )
}

export function formatPriceCents(cents: number): string {
  return (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)
}

/** Round monthly-equivalent to 2 decimals. */
export function monthlyEquivalentFromAnnual(annualCents: number): string {
  return (annualCents / 12 / 100).toFixed(2)
}
