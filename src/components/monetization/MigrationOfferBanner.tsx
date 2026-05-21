'use client'

import { useState, useEffect, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/AuthContext'
import { Link } from '@/i18n/navigation'

interface ActiveOffer {
  code: string
  expiresAt: string
  percentOff: number
  couponId: string
}

interface ApiResponse {
  offer: ActiveOffer | null
}

const DISMISS_KEY_PREFIX = 'migration-offer-dismissed:'
const COPY_FEEDBACK_MS = 1500

function isDismissed(code: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(DISMISS_KEY_PREFIX + code) === '1'
  } catch {
    return false
  }
}

function persistDismiss(code: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(DISMISS_KEY_PREFIX + code, '1')
  } catch {
    // Storage may be unavailable (private mode, quota). Dismiss is best-effort.
  }
}

function daysUntil(iso: string): number {
  const diffMs = new Date(iso).getTime() - Date.now()
  if (Number.isNaN(diffMs)) return 0
  return Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)))
}

export default function MigrationOfferBanner() {
  const t = useTranslations('migrationOffer')
  const { session } = useAuth()
  const [offer, setOffer] = useState<ActiveOffer | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const [copied, setCopied] = useState(false)

  const accessToken = session?.access_token

  useEffect(() => {
    if (!accessToken) {
      setOffer(null)
      setDismissed(false)
      return
    }

    let cancelled = false
    fetch('/api/migration-offers/active', {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then((r) => (r.ok ? r.json() : { offer: null }))
      .then((data: ApiResponse) => {
        if (cancelled) return
        const nextOffer = data.offer ?? null
        setOffer(nextOffer)
        setDismissed(nextOffer ? isDismissed(nextOffer.code) : false)
      })
      .catch(() => {
        if (!cancelled) {
          setOffer(null)
          setDismissed(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [accessToken])

  const expiresIn = useMemo(
    () => (offer ? daysUntil(offer.expiresAt) : 0),
    [offer],
  )

  if (!offer || dismissed) return null

  async function handleCopy() {
    if (!offer) return
    try {
      await navigator.clipboard.writeText(offer.code)
      setCopied(true)
      setTimeout(() => setCopied(false), COPY_FEEDBACK_MS)
    } catch {
      // Clipboard unavailable; users can still read the code from the banner.
    }
  }

  function handleDismiss() {
    if (!offer) return
    persistDismiss(offer.code)
    setDismissed(true)
  }

  return (
    <div
      data-testid="migration-offer-banner"
      className="fixed top-24 lg:top-28 left-4 right-4 z-40 max-w-xl mx-auto"
    >
      <div className="glass-panel rounded-2xl border border-tertiary/30 bg-tertiary/15 p-4 shadow-[0_0_40px_rgba(233,196,0,0.10)]">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-full bg-tertiary/20 flex items-center justify-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              className="text-tertiary"
              aria-hidden="true"
            >
              <path
                d="M20 12V8H4v8h16v-4zM4 6h16a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
              <path d="M8 12h8" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-on-surface text-sm font-bold mb-1">
              {t('headline')}
            </p>
            <p className="text-on-surface-variant text-xs mb-3">
              {t('body', {
                percentOff: offer.percentOff,
                expiresIn,
              })}
            </p>

            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="text-on-surface-variant text-[10px] font-label uppercase tracking-widest">
                {t('codeLabel')}
              </span>
              <code
                data-testid="migration-offer-code"
                className="px-2 py-1 rounded bg-surface/60 text-tertiary font-mono text-sm tracking-wider"
              >
                {offer.code}
              </code>
              <button
                type="button"
                data-testid="migration-offer-copy"
                onClick={handleCopy}
                className="text-on-surface-variant text-xs hover:text-on-surface transition-colors px-2 py-1 rounded border border-on-surface-variant/20"
                aria-label={t('copyButton')}
              >
                {copied ? t('copiedTooltip') : t('copyButton')}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/pricing"
                data-testid="migration-offer-cta"
                className="bg-tertiary text-on-tertiary font-label text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full hover:opacity-90 transition-opacity"
              >
                {t('ctaButton')}
              </Link>
              <button
                type="button"
                data-testid="migration-offer-dismiss"
                onClick={handleDismiss}
                className="text-on-surface-variant/60 text-xs hover:text-on-surface transition-colors"
              >
                {t('dismissButton')}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="text-on-surface-variant/40 hover:text-on-surface text-lg leading-none shrink-0"
            aria-label={t('dismissButton')}
          >
            &times;
          </button>
        </div>
      </div>
    </div>
  )
}
