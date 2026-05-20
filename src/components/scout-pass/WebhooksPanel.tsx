'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useApi } from '@/hooks/useApi'

export interface Webhook {
  id: string
  url: string
  label: string | null
  is_active: boolean
  created_at: string
}

interface WebhookCreatedPayload extends Webhook {
  hmac_secret: string
}

export default function WebhooksPanel() {
  const t = useTranslations('scoutPassDashboard')
  const { apiFetch } = useApi()
  const [webhooks, setWebhooks] = useState<Webhook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [draftUrl, setDraftUrl] = useState('')
  const [draftLabel, setDraftLabel] = useState('')
  const [createdSecret, setCreatedSecret] = useState<WebhookCreatedPayload | null>(null)

  const refresh = useCallback(() => {
    setLoading(true)
    setError(null)
    apiFetch('/api/scout/webhooks')
      .then((res) => {
        setWebhooks((res?.data ?? []) as Webhook[])
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'unknown')
      })
      .finally(() => setLoading(false))
  }, [apiFetch])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!draftUrl.startsWith('https://')) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await apiFetch('/api/scout/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: draftUrl.trim(),
          label: draftLabel.trim() || undefined,
        }),
      })
      const data = res?.data as WebhookCreatedPayload | undefined
      if (data) {
        setCreatedSecret(data)
        setDraftUrl('')
        setDraftLabel('')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'unknown')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/scout/webhooks/${id}`, { method: 'DELETE' })
      setWebhooks((current) => current.filter((w) => w.id !== id))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'unknown')
    }
  }

  function dismissCreated() {
    setCreatedSecret(null)
    refresh()
  }

  return (
    <section
      className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-6 md:p-8"
      aria-labelledby="webhooks-heading"
    >
      <header className="mb-5">
        <h2
          id="webhooks-heading"
          className="font-headline text-xl font-bold text-on-surface uppercase tracking-tight mb-1"
        >
          {t('settings.webhooksHeading')}
        </h2>
        <p className="text-on-surface-variant text-sm">
          {t('settings.webhooksDescription')}
        </p>
      </header>

      {error && (
        <p className="text-rose-300 text-xs mb-4" role="alert">
          {error}
        </p>
      )}

      {createdSecret && (
        <div
          className="rounded-xl border border-amber-400/40 bg-amber-500/[0.06] p-5 mb-6"
          data-testid="scout-pass-webhook-secret"
        >
          <p className="font-label text-[10px] font-bold uppercase tracking-widest text-amber-200 mb-2">
            {t('settings.webhookCreatedHeading')}
          </p>
          <p className="text-amber-100/90 text-sm mb-3">
            {t('settings.webhookCreatedWarning')}
          </p>
          <div className="rounded-lg bg-black/30 border border-white/[0.08] p-3 mb-4">
            <p className="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">
              {t('settings.webhookHmacLabel')}
            </p>
            <code className="block font-mono text-xs text-on-surface break-all">
              {createdSecret.hmac_secret}
            </code>
          </div>
          <button
            type="button"
            onClick={dismissCreated}
            className="px-4 py-2 rounded-full bg-amber-500/20 border border-amber-300/40 text-amber-100 font-label text-[10px] font-bold uppercase tracking-widest hover:bg-amber-500/30 transition-colors"
            data-testid="scout-pass-webhook-confirm-secret"
          >
            {t('settings.webhookCreatedConfirm')}
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-12 rounded-xl border border-white/[0.04] bg-white/[0.01] animate-pulse"
            />
          ))}
        </div>
      ) : webhooks.length === 0 ? (
        <p className="text-on-surface-variant text-sm py-3">
          {t('settings.webhooksEmpty')}
        </p>
      ) : (
        <ul className="space-y-2 mb-6" data-testid="scout-pass-webhooks-list">
          {webhooks.map((w) => (
            <li
              key={w.id}
              className="flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3"
            >
              <div className="flex-1 min-w-0">
                <p className="font-mono text-sm text-on-surface truncate">
                  {w.url}
                </p>
                {w.label && (
                  <p className="text-on-surface-variant text-xs mt-0.5">
                    {w.label}
                  </p>
                )}
              </div>
              <span
                className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-label font-bold uppercase tracking-widest ${
                  w.is_active
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-white/[0.06] text-on-surface-variant border border-white/[0.1]'
                }`}
              >
                {w.is_active
                  ? t('settings.webhookActive')
                  : t('settings.webhookInactive')}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(w.id)}
                className="font-label text-[10px] font-bold uppercase tracking-widest text-rose-300 hover:text-rose-200 transition-colors"
              >
                {t('settings.webhookDelete')}
              </button>
            </li>
          ))}
        </ul>
      )}

      {webhooks.length < 3 && !createdSecret && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          data-testid="scout-pass-webhook-form"
        >
          <label className="md:col-span-6 block">
            <span className="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1.5">
              {t('settings.webhookUrlLabel')}
            </span>
            <input
              type="url"
              required
              placeholder={t('settings.webhookUrlPlaceholder')}
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              className="w-full bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2.5 text-sm text-on-surface font-mono placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary/50"
            />
          </label>
          <label className="md:col-span-4 block">
            <span className="font-label text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1.5">
              {t('settings.webhookLabelLabel')}
            </span>
            <input
              type="text"
              maxLength={120}
              placeholder={t('settings.webhookLabelPlaceholder')}
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value)}
              className="w-full bg-black/30 border border-white/[0.08] rounded-lg px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:border-primary/50"
            />
          </label>
          <button
            type="submit"
            disabled={submitting || !draftUrl.startsWith('https://')}
            className="md:col-span-2 px-4 py-2.5 rounded-full bg-primary text-on-primary font-label text-[10px] font-bold uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting
              ? t('settings.webhookAddSubmitting')
              : t('settings.webhookAddButton')}
          </button>
        </form>
      )}
    </section>
  )
}
