'use client'

import { useEffect, useRef, useState } from 'react'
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
}: MatchAiPanelProps) {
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
          aria-label="Loading AI prediction"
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
