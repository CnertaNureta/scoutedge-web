'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useApi } from '@/hooks/useApi'

type Severity = 'critical' | 'high' | 'medium'
type Outcome = 'home' | 'draw' | 'away'

interface SignalCore {
  id: string
  match_id: string
  outcome: Outcome
  model_prob: number
  bookmaker_prob: number
  edge_pct: number
  best_odds: number
  best_bookmaker: string | null
  severity: Severity
  dispatched_at: string | null
}

interface SignalRow {
  id: string
  channel: 'telegram' | 'webhook'
  captured_odds: number
  outcome_correct: boolean | null
  settled_at: string | null
  created_at: string
  signal: SignalCore | SignalCore[] | null
}

interface NormalizedSignal {
  id: string
  capturedOdds: number
  outcomeCorrect: boolean | null
  createdAt: string
  matchId: string
  outcome: Outcome
  modelProb: number
  bookmakerProb: number
  edgePct: number
  bestOdds: number
  severity: Severity
  dispatchedAt: string | null
}

function normalize(rows: SignalRow[]): NormalizedSignal[] {
  return rows
    .map((row): NormalizedSignal | null => {
      const s = Array.isArray(row.signal) ? row.signal[0] : row.signal
      if (!s) return null
      return {
        id: row.id,
        capturedOdds: Number(row.captured_odds),
        outcomeCorrect: row.outcome_correct,
        createdAt: row.created_at,
        matchId: s.match_id,
        outcome: s.outcome,
        modelProb: Number(s.model_prob),
        bookmakerProb: Number(s.bookmaker_prob),
        edgePct: Number(s.edge_pct),
        bestOdds: Number(s.best_odds),
        severity: s.severity,
        dispatchedAt: s.dispatched_at,
      }
    })
    .filter((r): r is NormalizedSignal => r !== null)
}

function severityClasses(severity: Severity): string {
  if (severity === 'critical') {
    return 'bg-red-500/15 text-red-300 border border-red-400/30'
  }
  if (severity === 'high') {
    return 'bg-amber-400/15 text-amber-200 border border-amber-300/30'
  }
  return 'bg-white/[0.06] text-on-surface-variant border border-white/[0.12]'
}

function statusBadge(correct: boolean | null): { label: string; cls: string } {
  if (correct === true) {
    return {
      label: 'win',
      cls: 'text-emerald-300 bg-emerald-500/10 border border-emerald-400/30',
    }
  }
  if (correct === false) {
    return {
      label: 'loss',
      cls: 'text-rose-300 bg-rose-500/10 border border-rose-400/30',
    }
  }
  return {
    label: 'pending',
    cls: 'text-on-surface-variant bg-white/[0.04] border border-white/[0.1]',
  }
}

function formatPct(n: number, fractionDigits = 1): string {
  return `${(n * 100).toFixed(fractionDigits)}%`
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function SignalsTab() {
  const t = useTranslations('scoutPassDashboard')
  const { apiFetch } = useApi()
  const [signals, setSignals] = useState<NormalizedSignal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch('/api/scout/signals')
      .then((res) => {
        if (cancelled) return
        const data = (res?.data ?? []) as SignalRow[]
        setSignals(normalize(data))
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : 'unknown'
        setError(msg)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [apiFetch])

  if (loading) {
    return (
      <div className="space-y-3" data-testid="scout-pass-signals-loading">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 rounded-xl border border-white/[0.04] bg-white/[0.015] animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.04] p-6">
        <p className="text-rose-200 font-label text-xs uppercase tracking-widest mb-1">
          {t('errorGeneric')}
        </p>
        <p className="text-on-surface-variant text-sm">{error}</p>
      </div>
    )
  }

  if (signals.length === 0) {
    return (
      <div
        className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-12 text-center"
        data-testid="scout-pass-signals-empty"
      >
        <h2 className="font-headline text-xl text-on-surface mb-2">
          {t('signals.emptyTitle')}
        </h2>
        <p className="text-on-surface-variant text-sm max-w-md mx-auto">
          {t('signals.emptyBody')}
        </p>
      </div>
    )
  }

  return (
    <div
      className="rounded-2xl border border-white/[0.06] bg-white/[0.015] overflow-hidden"
      data-testid="scout-pass-signals-list"
    >
      <div className="hidden md:grid grid-cols-[1.4fr_0.7fr_0.6fr_0.6fr_0.7fr_0.7fr_0.7fr_0.8fr_0.9fr] gap-4 px-5 py-3 border-b border-white/[0.06] font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
        <div>{t('signals.headerMatch')}</div>
        <div>{t('signals.headerOutcome')}</div>
        <div>{t('signals.headerModel')}</div>
        <div>{t('signals.headerBookmaker')}</div>
        <div>{t('signals.headerEdge')}</div>
        <div>{t('signals.headerOdds')}</div>
        <div>{t('signals.headerSeverity')}</div>
        <div>{t('signals.headerStatus')}</div>
        <div className="text-right">{t('signals.headerDispatched')}</div>
      </div>

      <ul>
        {signals.map((s) => {
          const status = statusBadge(s.outcomeCorrect)
          const isHighEdge = s.edgePct >= 0.08
          const sevLabel =
            s.severity === 'critical'
              ? t('signals.severityCritical')
              : s.severity === 'high'
                ? t('signals.severityHigh')
                : t('signals.severityMedium')
          const statusLabel =
            status.label === 'win'
              ? t('signals.statusWin')
              : status.label === 'loss'
                ? t('signals.statusLoss')
                : t('signals.statusPending')
          return (
            <li
              key={s.id}
              className={`md:grid md:grid-cols-[1.4fr_0.7fr_0.6fr_0.6fr_0.7fr_0.7fr_0.7fr_0.8fr_0.9fr] gap-4 px-5 py-4 border-b last:border-b-0 border-white/[0.04] hover:bg-white/[0.02] transition-colors ${
                isHighEdge ? 'bg-primary/[0.02]' : ''
              }`}
            >
              <div className="flex items-center gap-2 mb-2 md:mb-0">
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {s.matchId.slice(0, 8)}
                </span>
              </div>
              <div className="text-sm text-on-surface font-headline uppercase tracking-wide">
                {s.outcome}
              </div>
              <div className="text-sm text-on-surface font-mono tabular-nums">
                {formatPct(s.modelProb)}
              </div>
              <div className="text-sm text-on-surface-variant font-mono tabular-nums">
                {formatPct(s.bookmakerProb)}
              </div>
              <div
                className={`text-sm font-mono font-bold tabular-nums ${
                  isHighEdge ? 'text-primary' : 'text-on-surface'
                }`}
              >
                {formatPct(s.edgePct, 2)}
              </div>
              <div className="text-sm text-on-surface font-mono tabular-nums">
                {s.capturedOdds.toFixed(2)}
              </div>
              <div>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-label font-bold uppercase tracking-widest ${severityClasses(s.severity)}`}
                >
                  {sevLabel}
                </span>
              </div>
              <div>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-label font-bold uppercase tracking-widest ${status.cls}`}
                >
                  {statusLabel}
                </span>
              </div>
              <div className="text-xs text-on-surface-variant md:text-right">
                {s.dispatchedAt ? formatDate(s.dispatchedAt) : formatDate(s.createdAt)}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
