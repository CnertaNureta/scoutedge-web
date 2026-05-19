'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/contexts/AuthContext'
import { getSupabase } from '@/lib/supabase'

interface TelegramLinkPayload {
  token: string
  expires_in: number
  bot_username: string
}

export default function TelegramPanel() {
  const t = useTranslations('scoutPassDashboard')
  const { user } = useAuth()
  const { apiFetch } = useApi()
  const [linked, setLinked] = useState<boolean | null>(null)
  const [linking, setLinking] = useState(false)
  const [tokenInfo, setTokenInfo] = useState<TelegramLinkPayload | null>(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refreshLinked = useCallback(async () => {
    if (!user) return
    try {
      const supabase = getSupabase()
      const { data } = await supabase
        .from('scout_alert_subscriptions')
        .select('telegram_chat_id')
        .eq('user_id', user.id)
        .maybeSingle()
      setLinked(Boolean(data?.telegram_chat_id))
    } catch {
      setLinked(false)
    }
  }, [user])

  useEffect(() => {
    refreshLinked()
  }, [refreshLinked])

  async function handleLink() {
    setLinking(true)
    setError(null)
    try {
      const res = await apiFetch('/api/scout/telegram/link', { method: 'POST' })
      setTokenInfo((res?.data ?? null) as TelegramLinkPayload | null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'unknown')
    } finally {
      setLinking(false)
    }
  }

  async function handleUnlink() {
    try {
      await apiFetch('/api/scout/telegram', { method: 'DELETE' })
      setLinked(false)
      setTokenInfo(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'unknown')
    }
  }

  async function handleCopy() {
    if (!tokenInfo) return
    try {
      await navigator.clipboard.writeText(`/link ${tokenInfo.token}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore — copy is a nice-to-have
    }
  }

  const botUsername = tokenInfo?.bot_username
    ? `@${tokenInfo.bot_username}`
    : '@ScoutEdgeBot'

  return (
    <section
      className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-6 md:p-8"
      aria-labelledby="telegram-heading"
      data-testid="scout-pass-telegram-panel"
    >
      <header className="mb-5">
        <h2
          id="telegram-heading"
          className="font-headline text-xl font-bold text-on-surface uppercase tracking-tight mb-1"
        >
          {t('settings.telegramHeading')}
        </h2>
        <p className="text-on-surface-variant text-sm">
          {t('settings.telegramDescription')}
        </p>
      </header>

      {error && (
        <p className="text-rose-300 text-xs mb-4" role="alert">
          {error}
        </p>
      )}

      {linked === null ? (
        <div className="h-12 rounded-xl border border-white/[0.04] bg-white/[0.01] animate-pulse" />
      ) : linked ? (
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-label text-[10px] font-bold uppercase tracking-widest">
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M20 6L9 17L4 12"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {t('settings.telegramLinked')}
          </span>
          <button
            type="button"
            onClick={handleUnlink}
            className="font-label text-[10px] font-bold uppercase tracking-widest text-rose-300 hover:text-rose-200 transition-colors"
          >
            {t('settings.telegramUnlink')}
          </button>
        </div>
      ) : tokenInfo ? (
        <div className="space-y-4">
          <ol className="space-y-3 text-sm text-on-surface-variant list-decimal list-inside">
            <li>{t('settings.telegramStep1', { botUsername })}</li>
            <li>
              {t('settings.telegramStep2')}
              <div className="mt-2 flex items-center gap-2">
                <code className="font-mono text-sm bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2 text-on-surface flex-1">
                  /link {tokenInfo.token}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-2 rounded-lg bg-white/[0.06] border border-white/[0.1] text-on-surface font-label text-[10px] font-bold uppercase tracking-widest hover:bg-white/[0.1] transition-colors"
                >
                  {copied
                    ? t('settings.telegramCopied')
                    : t('settings.telegramCopyToken')}
                </button>
              </div>
            </li>
          </ol>
          <p className="text-on-surface-variant/70 text-xs">
            {t('settings.telegramTokenExpiry', { seconds: tokenInfo.expires_in })}
          </p>
          <button
            type="button"
            onClick={() => {
              setTokenInfo(null)
              refreshLinked()
            }}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-[10px] font-bold uppercase tracking-widest hover:brightness-110 transition-all"
          >
            {t('settings.telegramRefresh')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleLink}
          disabled={linking}
          className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-[10px] font-bold uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-40"
        >
          {linking
            ? t('settings.telegramLinking')
            : t('settings.telegramLinkCta')}
        </button>
      )}
    </section>
  )
}
