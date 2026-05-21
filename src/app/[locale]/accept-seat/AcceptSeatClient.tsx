'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { useAuth } from '@/contexts/AuthContext'
import GlassCard from '@/components/ui/GlassCard'

type State =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'error'; code: string }

export default function AcceptSeatClient() {
  const t = useTranslations('seatManagement.accept')
  const router = useRouter()
  const searchParams = useSearchParams()
  const inviteId = searchParams.get('invite')
  const { user, session, loading: authLoading } = useAuth()
  const [state, setState] = useState<State>({ kind: 'idle' })

  useEffect(() => {
    if (authLoading) return
    if (!inviteId || !/^[0-9a-f-]{36}$/i.test(inviteId)) {
      setState({ kind: 'error', code: 'invalid_invite' })
      return
    }
    if (!user || !session?.access_token) {
      const next = `/accept-seat?invite=${inviteId}`
      router.replace(`/auth/login?next=${encodeURIComponent(next)}`)
      return
    }
    if (state.kind !== 'idle') return

    let cancelled = false
    setState({ kind: 'submitting' })
    fetch(`/api/seats/${inviteId}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok || !body.ok) {
          setState({ kind: 'error', code: body.error ?? `http_${res.status}` })
          return
        }
        setState({ kind: 'success' })
        setTimeout(() => {
          if (!cancelled) router.replace('/scout-pass?seat_accepted=1')
        }, 1200)
      })
      .catch((err) => {
        if (!cancelled) setState({ kind: 'error', code: err?.message ?? 'network_error' })
      })

    return () => {
      cancelled = true
    }
  }, [authLoading, user, session?.access_token, inviteId, router, state.kind])

  return (
    <main className="max-w-md mx-auto px-4 py-24" data-testid="accept-seat-page">
      <GlassCard className="p-10 text-center">
        {state.kind === 'submitting' && (
          <div data-testid="accept-seat-submitting">
            <p className="font-headline text-xl text-on-surface mb-2">{t('checking')}</p>
            <div className="h-1 w-32 mx-auto bg-white/[0.05] rounded overflow-hidden">
              <div className="h-full w-1/2 bg-primary animate-pulse" />
            </div>
          </div>
        )}
        {state.kind === 'success' && (
          <div data-testid="accept-seat-success">
            <h1 className="font-headline text-2xl text-on-surface mb-3">{t('successHeading')}</h1>
            <p className="text-on-surface-variant">{t('successDescription')}</p>
          </div>
        )}
        {state.kind === 'error' && (
          <div data-testid="accept-seat-error">
            <h1 className="font-headline text-2xl text-on-surface mb-3">{t('errorHeading')}</h1>
            <p className="text-on-surface-variant mb-6">
              {t.has(`errors.${state.code}`) ? t(`errors.${state.code}`) : t('errors.generic')}
            </p>
            <Link
              href="/scout-pass"
              className="inline-block px-6 py-3 rounded-full bg-primary text-on-primary font-label text-xs font-bold uppercase tracking-widest hover:brightness-110 transition"
            >
              {t('goToScoutPass')}
            </Link>
          </div>
        )}
        {state.kind === 'idle' && (
          <p className="text-on-surface-variant" data-testid="accept-seat-idle">
            {t('checking')}
          </p>
        )}
      </GlassCard>
    </main>
  )
}
