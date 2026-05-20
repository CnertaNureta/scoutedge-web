'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useApi } from '@/hooks/useApi'

interface RoiPayload {
  hit_rate: number | null
  avg_edge_pct: number | null
  hypothetical_roi: number | null
  total_signals: number
  settled_signals: number
}

function formatPct(n: number | null, fractionDigits = 1): string {
  if (n === null || Number.isNaN(n)) return '—'
  return `${(n * 100).toFixed(fractionDigits)}%`
}

function formatRoi(n: number | null): { display: string; positive: boolean | null } {
  if (n === null || Number.isNaN(n)) return { display: '—', positive: null }
  const pct = n * 100
  const sign = pct >= 0 ? '+' : ''
  return { display: `${sign}${pct.toFixed(1)}%`, positive: pct >= 0 }
}

export default function RoiTab() {
  const t = useTranslations('scoutPassDashboard')
  const { apiFetch } = useApi()
  const [roi, setRoi] = useState<RoiPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    apiFetch('/api/scout/roi')
      .then((res) => {
        if (cancelled) return
        setRoi((res?.data ?? null) as RoiPayload | null)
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
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4" data-testid="scout-pass-roi-loading">
        <div className="md:col-span-7 h-48 rounded-2xl border border-white/[0.04] bg-white/[0.015] animate-pulse" />
        <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl border border-white/[0.04] bg-white/[0.015] animate-pulse"
            />
          ))}
        </div>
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

  if (!roi || roi.total_signals === 0) {
    return (
      <div
        className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-12 text-center"
        data-testid="scout-pass-roi-empty"
      >
        <h2 className="font-headline text-xl text-on-surface mb-2">
          {t('roi.emptyTitle')}
        </h2>
        <p className="text-on-surface-variant text-sm max-w-md mx-auto">
          {t('roi.emptyBody')}
        </p>
      </div>
    )
  }

  const roiFmt = formatRoi(roi.hypothetical_roi)
  const winningSignals =
    roi.hit_rate !== null && roi.settled_signals > 0
      ? Math.round(roi.hit_rate * roi.settled_signals)
      : 0

  return (
    <div className="space-y-6" data-testid="scout-pass-roi-content">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/[0.06] via-transparent to-primary/[0.02] p-7 md:p-9 flex flex-col justify-between">
          <div>
            <p className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-3">
              {t('roi.hypotheticalRoi')}
            </p>
            <div
              className={`font-headline tracking-tight leading-none ${
                roiFmt.positive === null
                  ? 'text-on-surface'
                  : roiFmt.positive
                    ? 'text-primary'
                    : 'text-rose-300'
              } text-6xl md:text-7xl font-bold`}
              data-testid="scout-pass-roi-hypothetical"
            >
              {roiFmt.display}
            </div>
          </div>
          <p className="text-on-surface-variant/80 text-xs leading-relaxed max-w-md mt-6">
            {t('roi.caveat')}
          </p>
        </div>

        <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-4">
          <StatCard
            label={t('roi.hitRate')}
            value={formatPct(roi.hit_rate)}
            sub={t('roi.hitRateDenominator', {
              wins: winningSignals,
              total: roi.settled_signals,
            })}
            testid="scout-pass-roi-hit-rate"
          />
          <StatCard
            label={t('roi.avgEdge')}
            value={formatPct(roi.avg_edge_pct, 2)}
            testid="scout-pass-roi-avg-edge"
          />
          <StatCard
            label={t('roi.totalSignals')}
            value={String(roi.total_signals)}
            sub={`${roi.settled_signals} ${t('roi.settledLabel')}`}
            testid="scout-pass-roi-total"
          />
        </div>
      </div>
    </div>
  )
}

interface StatCardProps {
  label: string
  value: string
  sub?: string
  testid?: string
}

function StatCard({ label, value, sub, testid }: StatCardProps) {
  return (
    <div
      className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5"
      data-testid={testid}
    >
      <p className="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
        {label}
      </p>
      <p className="font-headline text-3xl font-bold text-on-surface tabular-nums">
        {value}
      </p>
      {sub && (
        <p className="text-on-surface-variant text-xs mt-1.5">{sub}</p>
      )}
    </div>
  )
}
