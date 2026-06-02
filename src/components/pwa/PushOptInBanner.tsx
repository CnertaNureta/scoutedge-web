'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { usePushNotifications } from '@/hooks/usePushNotifications'

const DISMISSED_KEY = 'push-optin-dismissed'
const DISMISSED_EXPIRES_MS = 14 * 24 * 60 * 60 * 1000
const ENGAGEMENT_DELAY_MS = 25_000
const SUPPRESS_PATHS = ['/auth', '/dashboard', '/subscribe']

function shouldSuppress(pathname: string | null): boolean {
  if (!pathname) return false
  return SUPPRESS_PATHS.some((p) => pathname.includes(p))
}

function wasDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY)
    if (!raw) return false
    const expiresAt = Number(raw)
    if (!Number.isFinite(expiresAt)) return false
    return Date.now() < expiresAt
  } catch {
    return false
  }
}

export default function PushOptInBanner() {
  const t = useTranslations('pwaPushOptInBanner')
  const pathname = usePathname()
  const { isSupported, permission, isSubscribed, subscribe, loading, error } =
    usePushNotifications()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!isSupported) return
    if (permission !== 'default') return
    if (isSubscribed) return
    if (shouldSuppress(pathname)) return
    if (wasDismissedRecently()) return

    const timer = setTimeout(() => setVisible(true), ENGAGEMENT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isSupported, permission, isSubscribed, pathname])

  useEffect(() => {
    if (isSubscribed) setVisible(false)
  }, [isSubscribed])

  function dismiss() {
    try {
      localStorage.setItem(
        DISMISSED_KEY,
        String(Date.now() + DISMISSED_EXPIRES_MS)
      )
    } catch {
      /* storage blocked — accept dismissal in-memory only */
    }
    setVisible(false)
  }

  async function handleEnable() {
    await subscribe({ match_reminder: true, daily_brief: true, breaking_news: true })
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label={t('dialogAriaLabel')}
      className="fixed bottom-4 left-4 right-4 z-[110] mx-auto max-w-md rounded-2xl bg-surface-1 p-4 shadow-2xl ring-1 ring-on-surface/15 md:bottom-6 md:left-auto md:right-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
          <span aria-hidden="true" className="text-xl">🔔</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-headline text-sm uppercase tracking-tight text-on-surface">
            {t('title')}
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            {t('description')}
          </p>
          {error ? (
            <p className="mt-2 text-xs text-red-400">{error}</p>
          ) : null}
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleEnable}
              disabled={loading}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-on-primary shadow disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {loading ? t('enabling') : t('enable')}
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-widest text-on-surface-variant hover:text-on-surface focus:outline-none"
            >
              {t('notNow')}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t('dismiss')}
          className="ml-1 text-on-surface-variant hover:text-on-surface focus:outline-none"
        >
          <span aria-hidden="true" className="text-xl leading-none">×</span>
        </button>
      </div>
    </div>
  )
}
