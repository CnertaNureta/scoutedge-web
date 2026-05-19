import { createHmac } from 'crypto'
import type { SupabaseClient } from '@supabase/supabase-js'

export interface ScoutEdgeSignal {
  id: string
  match_id: string
  signal_type: string
  market: string
  outcome: 'home' | 'draw' | 'away'
  model_prob: number
  bookmaker_prob: number
  edge_pct: number
  best_odds: number
  best_bookmaker: string | null
  severity: 'medium' | 'high' | 'critical'
  dispatched_at: string | null
}

export interface MatchInfo {
  kickoff_utc: string | null
  home_team_name: string | null
  away_team_name: string | null
}

export interface WebhookRow {
  id: string
  user_id: string
  url: string
  hmac_secret: string
  is_active: boolean
}

export interface SubscriberRow {
  user_id: string
  telegram_chat_id: string | null
  telegram_paused: boolean
}

const WEBHOOK_TIMEOUT_MS = 3000

export interface WebhookPayloadV1 {
  version: 1
  signal_id: string
  match_id: string
  kickoff_utc: string | null
  home_team: string | null
  away_team: string | null
  signal_type: string
  market: string
  outcome: 'home' | 'draw' | 'away'
  model_prob: number
  bookmaker_prob: number
  edge_pct: number
  best_odds: number
  best_bookmaker: string | null
  severity: 'medium' | 'high' | 'critical'
  dispatched_at: string
}

export function buildWebhookPayload(
  signal: ScoutEdgeSignal,
  match: MatchInfo,
  dispatchedAt: string,
): WebhookPayloadV1 {
  return {
    version: 1,
    signal_id: signal.id,
    match_id: signal.match_id,
    kickoff_utc: match.kickoff_utc,
    home_team: match.home_team_name,
    away_team: match.away_team_name,
    signal_type: signal.signal_type,
    market: signal.market,
    outcome: signal.outcome,
    model_prob: Number(signal.model_prob),
    bookmaker_prob: Number(signal.bookmaker_prob),
    edge_pct: Number(signal.edge_pct),
    best_odds: Number(signal.best_odds),
    best_bookmaker: signal.best_bookmaker,
    severity: signal.severity,
    dispatched_at: dispatchedAt,
  }
}

export function signPayload(secret: string, rawBody: string): string {
  return createHmac('sha256', secret).update(rawBody).digest('hex')
}

export interface WebhookAttempt {
  webhookId: string
  signalId: string
  httpStatus: number | null
  errorMsg: string | null
  delivered: boolean
}

export async function postWebhook(
  webhook: WebhookRow,
  rawBody: string,
  signalId: string,
): Promise<WebhookAttempt> {
  const signature = signPayload(webhook.hmac_secret, rawBody)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS)
  try {
    const res = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-scout-signature': `sha256=${signature}`,
        'user-agent': 'ScoutEdge-Webhook/1',
      },
      body: rawBody,
      signal: controller.signal,
    })
    return {
      webhookId: webhook.id,
      signalId,
      httpStatus: res.status,
      errorMsg: res.ok ? null : `HTTP ${res.status}`,
      delivered: res.ok,
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown error'
    return {
      webhookId: webhook.id,
      signalId,
      httpStatus: null,
      errorMsg: msg.slice(0, 500),
      delivered: false,
    }
  } finally {
    clearTimeout(timer)
  }
}

export async function sendTelegramMessage(
  chatId: string,
  text: string,
  botToken: string,
): Promise<{ ok: boolean; error?: string }> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS)
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
        }),
        signal: controller.signal,
      },
    )
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` }
    return { ok: true }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown error'
    return { ok: false, error: msg.slice(0, 500) }
  } finally {
    clearTimeout(timer)
  }
}

export function formatTelegramMessage(
  signal: ScoutEdgeSignal,
  match: MatchInfo,
): string {
  const home = match.home_team_name ?? 'Home'
  const away = match.away_team_name ?? 'Away'
  const edgePct = (Number(signal.edge_pct) * 100).toFixed(1)
  const modelPct = (Number(signal.model_prob) * 100).toFixed(1)
  const bookPct = (Number(signal.bookmaker_prob) * 100).toFixed(1)
  return [
    `*Scout Edge Signal — ${signal.severity.toUpperCase()}*`,
    `${home} vs ${away}`,
    `Pick: *${signal.outcome.toUpperCase()}* @ ${signal.best_odds}` +
      (signal.best_bookmaker ? ` (${signal.best_bookmaker})` : ''),
    `Edge: *${edgePct}%* — model ${modelPct}% vs book ${bookPct}%`,
  ].join('\n')
}

/** Type-safe loader for a signal row by id using a supabase admin client. */
export async function loadSignal(
  admin: SupabaseClient,
  signalId: string,
): Promise<{ signal: ScoutEdgeSignal; match: MatchInfo } | null> {
  const { data, error } = await admin
    .from('scout_edge_signals')
    .select(
      `
      id, match_id, signal_type, market, outcome,
      model_prob, bookmaker_prob, edge_pct,
      best_odds, best_bookmaker, severity, dispatched_at,
      match:matches!match_id(
        kickoff_utc,
        home_team:teams!home_team_id(name),
        away_team:teams!away_team_id(name)
      )
    `,
    )
    .eq('id', signalId)
    .maybeSingle()

  if (error || !data) return null

  const raw = data as unknown as ScoutEdgeSignal & {
    match:
      | {
          kickoff_utc: string | null
          home_team: { name: string } | { name: string }[] | null
          away_team: { name: string } | { name: string }[] | null
        }
      | null
  }

  const m = raw.match
  const homeTeam = Array.isArray(m?.home_team) ? m?.home_team[0] : m?.home_team
  const awayTeam = Array.isArray(m?.away_team) ? m?.away_team[0] : m?.away_team

  const signal: ScoutEdgeSignal = {
    id: raw.id,
    match_id: raw.match_id,
    signal_type: raw.signal_type,
    market: raw.market,
    outcome: raw.outcome,
    model_prob: raw.model_prob,
    bookmaker_prob: raw.bookmaker_prob,
    edge_pct: raw.edge_pct,
    best_odds: raw.best_odds,
    best_bookmaker: raw.best_bookmaker,
    severity: raw.severity,
    dispatched_at: raw.dispatched_at,
  }
  const match: MatchInfo = {
    kickoff_utc: m?.kickoff_utc ?? null,
    home_team_name: homeTeam?.name ?? null,
    away_team_name: awayTeam?.name ?? null,
  }

  return { signal, match }
}
