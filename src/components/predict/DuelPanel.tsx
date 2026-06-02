'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  BridgeError,
  getDuelScorecard,
  type DuelScorecardResponse,
} from '@/lib/prediction-bridge'

interface DuelPanelProps {
  userId: string
  /**
   * Defer the network fetch until the panel scrolls into view. Defaults to true
   * so the leaderboard table can render immediately and the scorecard summary
   * fetches only when actually visible.
   */
  lazy?: boolean
}

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; scorecard: DuelScorecardResponse }
  | { kind: 'unavailable' }

const SKELETON_HEIGHT = 96

export default function DuelPanel({ userId, lazy = true }: DuelPanelProps) {
  const t = useTranslations('predictDuelPanel')
  const [state, setState] = useState<State>(lazy ? { kind: 'idle' } : { kind: 'loading' })
  const rootRef = useRef<HTMLDivElement | null>(null)
  const fetchStartedRef = useRef(false)

  useEffect(() => {
    if (state.kind !== 'loading') return
    let cancelled = false
    ;(async () => {
      try {
        const scorecard = await getDuelScorecard(userId)
        if (!cancelled) setState({ kind: 'ready', scorecard })
      } catch (err) {
        if (cancelled) return
        // 404 → user has no duel record yet (new account).
        // 5xx → service degraded. Either way: hide silently rather than show a
        // broken card above the leaderboard table.
        if (err instanceof BridgeError && (err.status === 404 || err.retryable)) {
          setState({ kind: 'unavailable' })
          return
        }
        setState({ kind: 'unavailable' })
      }
    })()
    return () => {
      cancelled = true
    }
  }, [userId, state.kind])

  useEffect(() => {
    if (!lazy || state.kind !== 'idle' || fetchStartedRef.current) return
    const el = rootRef.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      fetchStartedRef.current = true
      setState({ kind: 'loading' })
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            fetchStartedRef.current = true
            setState({ kind: 'loading' })
            observer.disconnect()
            break
          }
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [lazy, state.kind])

  if (state.kind === 'unavailable') return null

  return (
    <div ref={rootRef} data-testid={`duel-panel-${userId}`}>
      {state.kind === 'idle' && (
        <div
          aria-hidden="true"
          className="rounded-2xl border border-white/[0.04]"
          style={{ height: SKELETON_HEIGHT }}
        />
      )}
      {state.kind === 'loading' && (
        <div
          role="status"
          aria-label={t('loadingAriaLabel')}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] animate-pulse"
          style={{ height: SKELETON_HEIGHT }}
        />
      )}
      {state.kind === 'ready' && <DuelScorecardSummary scorecard={state.scorecard} />}
    </div>
  )
}

interface DuelScorecardSummaryProps {
  scorecard: DuelScorecardResponse
}

function DuelScorecardSummary({ scorecard }: DuelScorecardSummaryProps) {
  const t = useTranslations('predictDuelPanel')
  const winRate =
    scorecard.total_duels > 0
      ? Math.round((scorecard.wins / scorecard.total_duels) * 100)
      : 0

  return (
    <section
      data-testid="duel-scorecard-summary"
      aria-label={t('summaryAriaLabel')}
      className="glass-panel rounded-2xl border border-white/[0.08] shadow-2xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-on-surface-variant">
            {t('yourDuelRecord')}
          </p>
          <h2 className="font-display text-2xl text-primary mt-1">🤖 vs 👤</h2>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-on-surface-variant">{t('score')}</p>
          <p className="font-display text-3xl text-primary">{scorecard.score}</p>
        </div>
      </div>

      <dl className="grid grid-cols-4 gap-3 text-center">
        <div>
          <dt className="text-xs text-on-surface-variant uppercase tracking-wider">{t('duels')}</dt>
          <dd className="text-on-surface font-bold text-lg mt-1">{scorecard.total_duels}</dd>
        </div>
        <div>
          <dt className="text-xs text-on-surface-variant uppercase tracking-wider">{t('wins')}</dt>
          <dd className="text-emerald-400 font-bold text-lg mt-1">{scorecard.wins}</dd>
        </div>
        <div>
          <dt className="text-xs text-on-surface-variant uppercase tracking-wider">{t('losses')}</dt>
          <dd className="text-rose-400 font-bold text-lg mt-1">{scorecard.losses}</dd>
        </div>
        <div>
          <dt className="text-xs text-on-surface-variant uppercase tracking-wider">{t('winPct')}</dt>
          <dd className="text-on-surface font-bold text-lg mt-1">{winRate}%</dd>
        </div>
      </dl>
    </section>
  )
}
