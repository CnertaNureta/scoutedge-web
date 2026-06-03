'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  BridgeError,
  getMatchPrediction,
  type FullPrediction,
} from '@/lib/prediction-bridge'
import { DivergenceCard } from './DivergenceCard'

interface MatchAiPanelProps {
  matchId: string
  userId: string
  /**
   * Defer the network fetch until the panel scrolls into view.
   * Defaults to true so a /predict list with 72 matches does not fan out 72
   * requests on first paint.
   */
  lazy?: boolean
  /**
   * Server-side prefetched prediction. When supplied, the panel renders
   * directly from this value and does NOT trigger its own client fetch.
   *   `null`     → server confirmed the match is not in the ML database;
   *                hide the panel completely.
   *   FullPrediction → render DivergenceCard immediately.
   * Omit the prop to use the legacy self-driven lazy-fetch path.
   */
  prediction?: FullPrediction | null
  /**
   * Parent's batch prefetch is in flight. The panel shows a loading skeleton
   * and does NOT trigger its own client fetch. When the parent finishes,
   * it should pass `prediction` (or omit `prefetchInFlight`) to flip the
   * panel into ready/unavailable state.
   */
  prefetchInFlight?: boolean
}

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; prediction: FullPrediction }
  | { kind: 'unavailable' }

const SKELETON_HEIGHT = 56

export default function MatchAiPanel({
  matchId,
  userId,
  lazy = true,
  prediction,
  prefetchInFlight = false,
}: MatchAiPanelProps) {
  const t = useTranslations('predictMatchAiPanel')
  // Controlled-by-parent path: when the page-level batch prefetch is the
  // source of truth, skip every state machine + effect below. This is what
  // /predict uses to avoid 64 client→fly.io requests on first paint.
  if (prediction === null) return null
  if (prediction !== undefined) {
    return (
      <div data-testid={`match-ai-panel-${matchId}`}>
        <DivergenceCard
          matchId={matchId}
          prediction={prediction}
          userId={userId}
        />
      </div>
    )
  }
  if (prefetchInFlight) {
    return (
      <div
        data-testid={`match-ai-panel-${matchId}`}
        role="status"
        aria-label={t('loadingAriaLabel')}
        className="rounded-xl border border-white/[0.06] bg-white/[0.02] animate-pulse"
        style={{ height: SKELETON_HEIGHT }}
      />
    )
  }
  return (
    <SelfDrivenPanel matchId={matchId} userId={userId} lazy={lazy} />
  )
}

function SelfDrivenPanel({
  matchId,
  userId,
  lazy,
}: {
  matchId: string
  userId: string
  lazy: boolean
}) {
  const t = useTranslations('predictMatchAiPanel')
  const [state, setState] = useState<State>(lazy ? { kind: 'idle' } : { kind: 'loading' })
  const rootRef = useRef<HTMLDivElement | null>(null)
  const fetchStartedRef = useRef(false)

  useEffect(() => {
    if (state.kind !== 'loading') return
    let cancelled = false
    ;(async () => {
      try {
        const prediction = await getMatchPrediction(matchId)
        if (!cancelled) setState({ kind: 'ready', prediction })
      } catch (err) {
        if (cancelled) return
        // 404 → match not in ML database (placeholder fixtures, knockout TBDs).
        // 5xx → service degraded. Either way: hide silently rather than show a
        // half-broken card next to the user prediction form.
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
  }, [matchId, state.kind])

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
    <div ref={rootRef} data-testid={`match-ai-panel-${matchId}`}>
      {state.kind === 'idle' && (
        <div
          aria-hidden="true"
          className="rounded-xl border border-white/[0.04]"
          style={{ height: SKELETON_HEIGHT }}
        />
      )}
      {state.kind === 'loading' && (
        <div
          role="status"
          aria-label={t('loadingAriaLabel')}
          className="rounded-xl border border-white/[0.06] bg-white/[0.02] animate-pulse"
          style={{ height: SKELETON_HEIGHT }}
        />
      )}
      {state.kind === 'ready' && (
        <DivergenceCard
          matchId={matchId}
          prediction={state.prediction}
          userId={userId}
        />
      )}
    </div>
  )
}
