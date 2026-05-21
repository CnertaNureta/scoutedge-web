'use client'

import { useState, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useAuth } from '@/contexts/AuthContext'
import GlassCard from '@/components/ui/GlassCard'

interface SeatRow {
  id: string
  entitlement_id: string
  invited_email: string | null
  assigned_user_id: string | null
  status: 'invited' | 'active' | 'revoked'
  created_at: string
  activated_at: string | null
}

interface OwnedSeatGroup {
  entitlement_id: string
  entitlement_type: string
  max_seats: number
  used: number
  remaining: number
  seats: SeatRow[]
}

interface SeatsResponse {
  owned: OwnedSeatGroup[]
  assigned: Array<{
    id: string
    entitlement_id: string
    activated_at: string | null
    user_entitlements: { entitlement_type: string; valid_until: string } | null
  }>
}

export default function SeatManagementPanel() {
  const t = useTranslations('seatManagement')
  const { session } = useAuth()
  const [data, setData] = useState<SeatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [emailDrafts, setEmailDrafts] = useState<Record<string, string>>({})
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null)

  const token = session?.access_token

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/seats', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`)
      setData(body as SeatsResponse)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'load_failed')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  const handleInvite = async (entitlementId: string) => {
    if (!token) return
    const email = (emailDrafts[entitlementId] ?? '').trim()
    if (!email) return
    setPendingAction(`invite:${entitlementId}`)
    setError(null)
    setLastInviteUrl(null)
    try {
      const res = await fetch('/api/seats/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ entitlementId, email }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? `HTTP ${res.status}`)
      setEmailDrafts((d) => ({ ...d, [entitlementId]: '' }))
      setLastInviteUrl(body.acceptUrl ?? null)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'invite_failed')
    } finally {
      setPendingAction(null)
    }
  }

  const handleRevoke = async (seatId: string) => {
    if (!token) return
    setPendingAction(`revoke:${seatId}`)
    setError(null)
    try {
      const res = await fetch(`/api/seats/${seatId}/revoke`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? `HTTP ${res.status}`)
      }
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'revoke_failed')
    } finally {
      setPendingAction(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4" data-testid="seat-management-loading">
        <div className="h-24 bg-white/[0.03] rounded-2xl animate-pulse" />
        <div className="h-24 bg-white/[0.02] rounded-2xl animate-pulse" />
      </div>
    )
  }

  const owned = data?.owned ?? []
  const assigned = data?.assigned ?? []

  if (owned.length === 0 && assigned.length === 0) {
    return (
      <GlassCard className="p-8 text-center" data-testid="seat-management-empty">
        <p className="text-on-surface-variant">{t('emptyState')}</p>
      </GlassCard>
    )
  }

  return (
    <div className="space-y-8" data-testid="seat-management-root">
      {error && (
        <div
          role="alert"
          data-testid="seat-management-error"
          className="rounded-xl border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
        >
          {t.has(`errors.${error}`) ? t(`errors.${error}`) : t('errors.generic')}
        </div>
      )}

      {owned.map((group) => (
        <OwnedSeatGroupCard
          key={group.entitlement_id}
          group={group}
          draft={emailDrafts[group.entitlement_id] ?? ''}
          onDraftChange={(v) =>
            setEmailDrafts((d) => ({ ...d, [group.entitlement_id]: v }))
          }
          onInvite={() => handleInvite(group.entitlement_id)}
          onRevoke={handleRevoke}
          pendingAction={pendingAction}
        />
      ))}

      {lastInviteUrl && (
        <GlassCard className="p-5" data-testid="seat-invite-url-card">
          <p className="text-sm text-on-surface-variant mb-2">{t('inviteUrlLabel')}</p>
          <code className="block break-all rounded-lg bg-black/40 px-3 py-2 text-xs text-on-surface">
            {lastInviteUrl}
          </code>
        </GlassCard>
      )}

      {assigned.length > 0 && (
        <GlassCard className="p-6" data-testid="seat-assigned-list">
          <h3 className="font-headline text-lg text-on-surface mb-3">
            {t('assignedHeading')}
          </h3>
          <ul className="divide-y divide-white/[0.06]">
            {assigned.map((row) => (
              <li key={row.id} className="py-2 text-sm text-on-surface-variant">
                {row.user_entitlements?.entitlement_type ?? 'pass'} ·{' '}
                {row.activated_at ? new Date(row.activated_at).toLocaleDateString() : ''}
              </li>
            ))}
          </ul>
        </GlassCard>
      )}
    </div>
  )
}

interface GroupProps {
  group: OwnedSeatGroup
  draft: string
  onDraftChange: (value: string) => void
  onInvite: () => void
  onRevoke: (seatId: string) => void
  pendingAction: string | null
}

function OwnedSeatGroupCard({
  group,
  draft,
  onDraftChange,
  onInvite,
  onRevoke,
  pendingAction,
}: GroupProps) {
  const t = useTranslations('seatManagement')
  const isInviting = pendingAction === `invite:${group.entitlement_id}`
  const noRoom = group.remaining <= 0
  const activeOrInvited = group.seats.filter((s) => s.status !== 'revoked')

  return (
    <GlassCard className="p-6" data-testid={`seat-group-${group.entitlement_id}`}>
      <header className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
        <h3 className="font-headline text-xl text-on-surface">
          {t(`tiers.${group.entitlement_type}` as const, {
            fallback: group.entitlement_type,
          } as never)}
        </h3>
        <span
          className="font-label text-xs font-bold uppercase tracking-widest text-tertiary"
          data-testid={`seat-count-${group.entitlement_id}`}
        >
          {t('seatsUsedOf', { used: group.used, total: group.max_seats })}
        </span>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          onInvite()
        }}
        className="flex flex-wrap gap-3 mb-6"
        data-testid={`seat-invite-form-${group.entitlement_id}`}
      >
        <input
          type="email"
          required
          placeholder={t('emailPlaceholder')}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          disabled={noRoom || isInviting}
          className="flex-1 min-w-[220px] rounded-full bg-white/[0.04] border border-white/[0.08] px-4 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary/60 disabled:opacity-50"
          aria-label={t('emailLabel')}
        />
        <button
          type="submit"
          disabled={noRoom || isInviting || !draft.trim()}
          className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-bold uppercase tracking-widest hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
          data-testid={`seat-invite-submit-${group.entitlement_id}`}
        >
          {isInviting ? t('inviting') : t('inviteButton')}
        </button>
      </form>

      {noRoom && (
        <p className="text-xs text-on-surface-variant mb-4" role="status">
          {t('allSeatsAssigned')}
        </p>
      )}

      {activeOrInvited.length === 0 ? (
        <p className="text-sm text-on-surface-variant">{t('noSeatsYet')}</p>
      ) : (
        <ul className="divide-y divide-white/[0.06]">
          {activeOrInvited.map((seat) => (
            <li
              key={seat.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
              data-testid={`seat-row-${seat.id}`}
            >
              <div className="flex flex-col min-w-0">
                <span className="text-sm text-on-surface truncate">
                  {seat.invited_email ?? t('noEmail')}
                </span>
                <span
                  className={`mt-1 inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                    seat.status === 'active'
                      ? 'bg-tertiary/15 text-tertiary border border-tertiary/30'
                      : 'bg-white/[0.06] text-on-surface-variant border border-white/[0.08]'
                  }`}
                >
                  {t(`status.${seat.status}`)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRevoke(seat.id)}
                disabled={pendingAction === `revoke:${seat.id}`}
                className="text-xs text-error hover:underline disabled:opacity-50"
                data-testid={`seat-revoke-${seat.id}`}
              >
                {pendingAction === `revoke:${seat.id}` ? t('revoking') : t('revokeButton')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  )
}
