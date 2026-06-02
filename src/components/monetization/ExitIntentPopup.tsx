'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import NewsletterSignup from './NewsletterSignup'

const STORAGE_KEY = 'exitIntentDismissedAt'
const SUBSCRIBED_KEY = 'newsletterSubscribed'
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000
const IDLE_TRIGGER_MS = 45_000
const SCROLL_UP_THRESHOLD_PX = 300
const SUPPRESS_PATHS = ['/subscribe', '/auth', '/dashboard']

function shouldSuppress(pathname: string | null): boolean {
  if (!pathname) return false
  return SUPPRESS_PATHS.some((p) => pathname.includes(p))
}

function wasDismissedRecently(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const ts = Number(raw)
    if (!Number.isFinite(ts)) return false
    return Date.now() - ts < DISMISS_TTL_MS
  } catch {
    return false
  }
}

function isAlreadySubscribed(): boolean {
  try {
    return localStorage.getItem(SUBSCRIBED_KEY) === '1'
  } catch {
    return false
  }
}

export default function ExitIntentPopup() {
  const t = useTranslations('monetizationExitIntentPopup')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [armed, setArmed] = useState(false)
  const dismissedRef = useRef(false)
  const shownRef = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    setOpen(false)
    setArmed(false)
    dismissedRef.current = false
    shownRef.current = false
    if (shouldSuppress(pathname)) return
    if (wasDismissedRecently()) return
    if (isAlreadySubscribed()) return

    const armTimer = setTimeout(() => setArmed(true), 8_000)
    return () => clearTimeout(armTimer)
  }, [pathname])

  useEffect(() => {
    if (!armed) return
    if (typeof window === 'undefined') return

    let lastY = window.scrollY
    let maxY = window.scrollY
    let idleTimer: ReturnType<typeof setTimeout> | undefined

    const trigger = (reason: 'mouseleave' | 'idle' | 'scrollup') => {
      if (shownRef.current || dismissedRef.current) return
      if (wasDismissedRecently() || isAlreadySubscribed()) return
      shownRef.current = true
      setOpen(true)
      window.dispatchEvent(new CustomEvent('exit-intent:shown', { detail: { reason } }))
    }

    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget) return
      if (e.clientY <= 8) trigger('mouseleave')
    }

    const onScroll = () => {
      const y = window.scrollY
      if (y > maxY) maxY = y
      const wentUp = lastY - y
      if (maxY > 600 && wentUp > SCROLL_UP_THRESHOLD_PX) trigger('scrollup')
      lastY = y
    }

    const resetIdle = () => {
      if (idleTimer) clearTimeout(idleTimer)
      idleTimer = setTimeout(() => trigger('idle'), IDLE_TRIGGER_MS)
    }

    document.addEventListener('mouseout', onMouseOut)
    window.addEventListener('scroll', onScroll, { passive: true })
    ;['mousemove', 'keydown', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, resetIdle, { passive: true })
    )
    resetIdle()

    return () => {
      document.removeEventListener('mouseout', onMouseOut)
      window.removeEventListener('scroll', onScroll)
      ;['mousemove', 'keydown', 'touchstart'].forEach((ev) =>
        window.removeEventListener(ev, resetIdle)
      )
      if (idleTimer) clearTimeout(idleTimer)
    }
  }, [armed])

  function dismiss() {
    dismissedRef.current = true
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now()))
    } catch {
      /* storage blocked — accept the dismissal in-memory only */
    }
    setOpen(false)
    setArmed(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismiss()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-intent-title"
      className="fixed inset-0 z-[120] flex items-center justify-center px-4"
    >
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={dismiss}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-md">
        <button
          type="button"
          onClick={dismiss}
          aria-label={t('closeAriaLabel')}
          className="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface-1 text-on-surface shadow-lg ring-1 ring-on-surface/15 hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <span aria-hidden="true" className="text-xl leading-none">×</span>
        </button>
        <div id="exit-intent-title" className="sr-only">
          {t('title')}
        </div>
        <NewsletterSignup variant="inline" source="popup" />
      </div>
    </div>
  )
}
