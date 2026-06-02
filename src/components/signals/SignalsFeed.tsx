'use client'

import { useTranslations } from 'next-intl'
import { useSignalsLive } from '@/hooks/useSignalsLive'
import type { ConnectionStatus } from '@/hooks/useRealtimeChannel'
import type { SignalNewPayload } from '@/lib/realtime-channels'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'

type SignalsFeedTranslator = ReturnType<typeof useTranslations<'signalsSignalsFeed'>>

const SEVERITY_STYLES = {
  critical: { badge: 'primary' as const, dot: 'bg-red-500', labelKey: 'severityCritical' as const },
  high: { badge: 'secondary' as const, dot: 'bg-amber-500', labelKey: 'severityHigh' as const },
  medium: { badge: 'tertiary' as const, dot: 'bg-blue-400', labelKey: 'severityMedium' as const },
  low: { badge: 'outline' as const, dot: 'bg-white/30', labelKey: 'severityLow' as const },
} as const

function ConnectionDot({ status }: { status: ConnectionStatus }) {
  const color = status === 'connected'
    ? 'bg-emerald-400'
    : status === 'connecting'
      ? 'bg-amber-400 animate-pulse'
      : 'bg-red-400'
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${color}`} />
}

function SignalRow({ signal }: { signal: SignalNewPayload }) {
  const t = useTranslations('signalsSignalsFeed')
  const style = SEVERITY_STYLES[signal.severity] ?? SEVERITY_STYLES.low
  const timeAgo = formatTimeAgo(signal.timestamp, t)

  return (
    <div
      data-testid={signal.severity === 'high' || signal.severity === 'critical' ? 'signal-impact-high' : 'signal-item'}
      className="flex items-start gap-3 py-3 border-b border-white/[0.06] last:border-0"
    >
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug text-on-surface">{signal.headline}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Badge variant={style.badge} size="sm">{t(style.labelKey)}</Badge>
          {signal.team_slug && (
            <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
              {signal.team_slug}
            </span>
          )}
          <span className="font-label text-[10px] tracking-wide text-on-surface-variant/60">
            {timeAgo}
          </span>
        </div>
      </div>
    </div>
  )
}

function formatTimeAgo(iso: string, t: SignalsFeedTranslator): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return t('timeAgoJustNow')
  if (mins < 60) return t('timeAgoMinutes', { count: mins })
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return t('timeAgoHours', { count: hrs })
  return t('timeAgoDays', { count: Math.floor(hrs / 24) })
}

interface SignalsFeedProps {
  teamSlug?: string
  maxVisible?: number
}

export default function SignalsFeed({ teamSlug, maxVisible = 10 }: SignalsFeedProps) {
  const t = useTranslations('signalsSignalsFeed')
  const { state, connectionStatus, lastUpdatedAt, markRead } = useSignalsLive(teamSlug)
  const visibleSignals = state.signals.slice(0, maxVisible)

  return (
    <GlassCard className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-headline text-base uppercase tracking-wide text-on-surface">
            {t('title')}
          </h3>
          <ConnectionDot status={connectionStatus} />
        </div>
        {state.unreadCount > 0 && (
          <button
            onClick={markRead}
            className="font-label text-[10px] font-semibold uppercase tracking-widest text-primary hover:text-primary/80 transition-colors"
          >
            {t('unreadCount', { count: state.unreadCount })}
          </button>
        )}
      </div>

      {visibleSignals.length === 0 ? (
        <p className="text-sm text-on-surface-variant py-4 text-center">
          {connectionStatus === 'connected'
            ? t('emptyListening')
            : t('emptyConnecting')}
        </p>
      ) : (
        <div data-testid="signals-list" className="divide-y divide-white/[0.06]">
          {visibleSignals.map((signal) => (
            <SignalRow key={signal.signal_id} signal={signal} />
          ))}
        </div>
      )}

      {state.upgrades.length > 0 && (
        <div className="mt-4 pt-3 border-t border-white/[0.08]">
          <p className="font-label text-[10px] uppercase tracking-widest text-amber-400 mb-2">
            {t('recentUpgrades')}
          </p>
          {state.upgrades.slice(0, 3).map((u) => (
            <p key={`${u.signal_id}-${u.timestamp}`} className="text-xs text-on-surface-variant leading-relaxed">
              {t('signalUpgraded', { previous: u.previous_severity, next: u.new_severity, reason: u.reason })}
            </p>
          ))}
        </div>
      )}

      {lastUpdatedAt && (
        <p className="mt-3 font-label text-[10px] uppercase tracking-widest text-on-surface-variant/50 text-right">
          {t('updatedAt', { time: lastUpdatedAt.toLocaleTimeString() })}
        </p>
      )}
    </GlassCard>
  )
}
