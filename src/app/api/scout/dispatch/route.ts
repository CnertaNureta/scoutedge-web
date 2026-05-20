/**
 * Scout Pass — Internal Dispatch Endpoint
 * --------------------------------------------------------------
 * Service-role only. Called by the Python `dispatch_signals` cron after
 * `detect_edge_signals.py` inserts new `scout_edge_signals` rows.
 *
 * Architecture:
 *   1. Validate `Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}` via
 *      `safeCompare`. The cron is trusted; we DO NOT use `requireScoutPass`.
 *   2. Load the signal + match meta in one query.
 *   3. Find all Scout Pass holders with an unpaused alert subscription
 *      (telegram_chat_id NOT NULL) AND all active webhooks for any holder.
 *   4. Fan-out in PARALLEL via `Promise.allSettled` — telegram sends and
 *      webhook POSTs run concurrently. Sequential would be the perf cliff
 *      called out in the spec.
 *   5. Per-user log rows go into `scout_signal_log` (channel='telegram'
 *      and/or 'webhook'). Webhook attempts also record in
 *      `scout_webhook_delivery_log`.
 *   6. Mark `scout_edge_signals.dispatched_at = NOW()` once fan-out
 *      completes (regardless of individual delivery failures — retry is
 *      tracked at the delivery log).
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import { safeCompare } from '@/lib/crypto-utils'
import { apiError, apiSuccess } from '@/lib/api-v1/response'
import {
  loadSignal,
  buildWebhookPayload,
  formatTelegramMessage,
  postWebhook,
  sendTelegramMessage,
  type WebhookRow,
  type SubscriberRow,
} from '@/lib/scout-pass/dispatch'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

interface DispatchBody {
  signal_id?: unknown
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const UNIQUE_VIOLATION = '23505'

function requireServiceRole(req: NextRequest): boolean {
  const authHeader = req.headers.get('authorization') ?? ''
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) return false
  return safeCompare(authHeader, `Bearer ${serviceKey}`)
}

function isUniqueViolation(error: { code?: string } | null | undefined): boolean {
  return error?.code === UNIQUE_VIOLATION
}

export async function POST(req: NextRequest) {
  if (!requireServiceRole(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: DispatchBody
  try {
    body = (await req.json()) as DispatchBody
  } catch {
    return apiError('Invalid JSON', 400)
  }
  const signalId = typeof body.signal_id === 'string' ? body.signal_id : ''
  if (!UUID_RE.test(signalId)) return apiError('signal_id must be a UUID', 400)

  const admin = getSupabaseAdmin()
  const loaded = await loadSignal(admin, signalId)
  if (!loaded) return apiError('Signal not found', 404)
  const { signal, match } = loaded
  if (signal.dispatched_at !== null) {
    return apiSuccess({
      telegram_sent: 0,
      webhook_attempts: 0,
      already_dispatched: true,
    })
  }

  // ─── Find eligible subscribers (Scout Pass active + unpaused) ─────────
  const nowIso = new Date().toISOString()
  const { data: entRows, error: entErr } = await admin
    .from('user_entitlements')
    .select('user_id')
    .eq('entitlement_type', 'scout_pass')
    .gt('valid_until', nowIso)
  if (entErr) return apiError('Failed to load Scout Pass holders', 500)

  const eligibleUserIds = Array.from(
    new Set((entRows ?? []).map((r) => r.user_id as string)),
  )
  if (eligibleUserIds.length === 0) {
    const { error: markErr } = await admin
      .from('scout_edge_signals')
      .update({ dispatched_at: nowIso })
      .eq('id', signal.id)
    if (markErr) return apiError('Failed to mark signal dispatched', 500)
    return apiSuccess({ telegram_sent: 0, webhook_attempts: 0 })
  }

  const { data: subsRaw, error: subsErr } = await admin
    .from('scout_alert_subscriptions')
    .select('user_id, telegram_chat_id, telegram_paused')
    .in('user_id', eligibleUserIds)
    .eq('telegram_paused', false)
  if (subsErr) return apiError('Failed to load alert subscriptions', 500)

  const telegramSubs = (subsRaw ?? []).filter(
    (s): s is SubscriberRow & { telegram_chat_id: string } =>
      typeof s.telegram_chat_id === 'string' && s.telegram_chat_id.length > 0,
  )

  const { data: webhooksRaw, error: webhooksErr } = await admin
    .from('scout_webhooks')
    .select('id, user_id, url, hmac_secret, is_active')
    .in('user_id', eligibleUserIds)
    .eq('is_active', true)
  if (webhooksErr) return apiError('Failed to load webhooks', 500)
  const webhooks = (webhooksRaw ?? []) as WebhookRow[]

  // ─── Build payload ────────────────────────────────────────────────────
  const dispatchedAt = new Date().toISOString()
  const payload = buildWebhookPayload(signal, match, dispatchedAt)
  const rawBody = JSON.stringify(payload)
  const telegramText = formatTelegramMessage(signal, match)
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? ''

  // ─── Fan-out: Telegram ────────────────────────────────────────────────
  const telegramTasks = telegramSubs.map(async (sub) => {
    // Insert log row first; we keep the row even if Telegram send fails so
    // ROI counts what we *attempted* to deliver.
    const { error: logErr } = await admin.from('scout_signal_log').insert({
      user_id: sub.user_id,
      signal_id: signal.id,
      channel: 'telegram',
      captured_odds: signal.best_odds,
    })
    if (logErr) {
      if (isUniqueViolation(logErr)) {
        return { ok: false, skipped: true, error: 'duplicate signal log' }
      }
      return { ok: false, error: 'failed to log telegram signal' }
    }
    if (!botToken) return { ok: false, error: 'TELEGRAM_BOT_TOKEN unset' }
    return sendTelegramMessage(sub.telegram_chat_id, telegramText, botToken)
  })

  // ─── Fan-out: Webhooks (one log row per user, one attempt per webhook) ─
  const userWebhookGroups = new Map<string, WebhookRow[]>()
  for (const w of webhooks) {
    const list = userWebhookGroups.get(w.user_id) ?? []
    list.push(w)
    userWebhookGroups.set(w.user_id, list)
  }

  const webhookTasks: Promise<{ attempts: number; skipped: boolean }>[] = []
  for (const [userId, userWebhooks] of userWebhookGroups) {
    webhookTasks.push(
      (async () => {
        const { error: logErr } = await admin.from('scout_signal_log').insert({
          user_id: userId,
          signal_id: signal.id,
          channel: 'webhook',
          captured_odds: signal.best_odds,
        })
        if (logErr) {
          if (isUniqueViolation(logErr)) {
            return { attempts: 0, skipped: true }
          }
          throw new Error('failed to log webhook signal')
        }

        const attempts = await Promise.all(
          userWebhooks.map(async (wh) => {
            const attempt = await postWebhook(wh, rawBody, signal.id)
            await admin.from('scout_webhook_delivery_log').insert({
              webhook_id: attempt.webhookId,
              signal_id: attempt.signalId,
              attempt: 1,
              http_status: attempt.httpStatus,
              error_msg: attempt.errorMsg,
              delivered: attempt.delivered,
            })
            return attempt
          }),
        )
        return { attempts: attempts.length, skipped: false }
      })(),
    )
  }

  const [tgResults, whResults] = await Promise.all([
    Promise.allSettled(telegramTasks),
    Promise.allSettled(webhookTasks),
  ])

  const telegramSent = tgResults.filter(
    (r) => r.status === 'fulfilled' && (r.value as { ok: boolean }).ok,
  ).length
  const webhookAttempts = whResults.reduce(
    (count, result) =>
      result.status === 'fulfilled' ? count + result.value.attempts : count,
    0,
  )

  const { error: markErr } = await admin
    .from('scout_edge_signals')
    .update({ dispatched_at: dispatchedAt })
    .eq('id', signal.id)
  if (markErr) return apiError('Failed to mark signal dispatched', 500)

  return apiSuccess({
    telegram_sent: telegramSent,
    webhook_attempts: webhookAttempts,
  })
}
