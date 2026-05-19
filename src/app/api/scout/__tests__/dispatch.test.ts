import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const {
  mockFrom,
  mockSignal,
  mockMatch,
  mockLoadSignal,
  mockPostWebhook,
  mockSendTelegramMessage,
} = vi.hoisted(() => {
  const signal = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    match_id: '550e8400-e29b-41d4-a716-446655440000',
    signal_type: 'pre_match_edge',
    market: 'h2h',
    outcome: 'home' as const,
    model_prob: 0.6,
    bookmaker_prob: 0.5,
    edge_pct: 0.1,
    best_odds: 2.0,
    best_bookmaker: 'pinnacle',
    severity: 'high' as const,
    dispatched_at: null,
  }
  const match = {
    kickoff_utc: '2026-06-21T19:00:00Z',
    home_team_name: 'A',
    away_team_name: 'B',
  }
  return {
    mockFrom: vi.fn(),
    mockSignal: signal,
    mockMatch: match,
    mockLoadSignal: vi.fn().mockResolvedValue({
      signal,
      match,
    }),
    mockPostWebhook: vi.fn().mockResolvedValue({
      webhookId: 'wh1',
      signalId: signal.id,
      httpStatus: 200,
      errorMsg: null,
      delivered: true,
    }),
    mockSendTelegramMessage: vi.fn().mockResolvedValue({ ok: true }),
  }
})

vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({ from: mockFrom }),
}))

// Stub out network calls
vi.mock('@/lib/scout-pass/dispatch', async (orig) => {
  const actual = await orig<typeof import('@/lib/scout-pass/dispatch')>()
  return {
    ...actual,
    postWebhook: mockPostWebhook,
    sendTelegramMessage: mockSendTelegramMessage,
    loadSignal: mockLoadSignal,
  }
})

import { POST } from '../dispatch/route'

function makeReq(body: unknown, auth?: string): NextRequest {
  const headers = new Headers({ 'content-type': 'application/json' })
  if (auth) headers.set('authorization', auth)
  return new NextRequest(new URL('http://localhost/api/scout/dispatch'), {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
}

function chain(impl: Record<string, unknown> = {}) {
  const c: Record<string, unknown> = {}
  for (const k of [
    'select',
    'eq',
    'gt',
    'in',
    'update',
    'insert',
    'maybeSingle',
    'single',
    'order',
    'limit',
  ]) {
    c[k] = vi.fn().mockReturnValue(c)
  }
  Object.assign(c, impl)
  return c
}

describe('POST /api/scout/dispatch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLoadSignal.mockResolvedValue({
      signal: mockSignal,
      match: mockMatch,
    })
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'svc-secret'
    process.env.TELEGRAM_BOT_TOKEN = 'tok'
  })

  it('returns 401 without service-role auth', async () => {
    const res = await POST(makeReq({ signal_id: '550e8400-e29b-41d4-a716-446655440000' }))
    expect(res.status).toBe(401)
  })

  it('returns 400 for non-UUID signal_id', async () => {
    const res = await POST(makeReq({ signal_id: 'not-a-uuid' }, 'Bearer svc-secret'))
    expect(res.status).toBe(400)
  })

  it('fans out to telegram + webhooks on happy path', async () => {
    const entChain = chain()
    ;(entChain.gt as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: [{ user_id: 'u1' }],
      error: null,
    })
    const subsChain = chain()
    ;(subsChain.eq as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: [{ user_id: 'u1', telegram_chat_id: 'chat-123', telegram_paused: false }],
      error: null,
    })
    const whChain = chain()
    ;(whChain.eq as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: [
        {
          id: 'wh1',
          user_id: 'u1',
          url: 'https://example.com/h',
          hmac_secret: 'sec',
          is_active: true,
        },
      ],
      error: null,
    })
    // Inserts + final update all return resolved chains
    const insertChain = chain({ insert: vi.fn().mockResolvedValue({ error: null }) })
    const updateChain = chain({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })

    mockFrom
      .mockReturnValueOnce(entChain) // user_entitlements
      .mockReturnValueOnce(subsChain) // scout_alert_subscriptions
      .mockReturnValueOnce(whChain) // scout_webhooks
      .mockReturnValueOnce(insertChain) // telegram signal log
      .mockReturnValueOnce(insertChain) // webhook signal log
      .mockReturnValueOnce(insertChain) // webhook delivery log
      .mockReturnValueOnce(updateChain) // mark dispatched

    const res = await POST(
      makeReq({ signal_id: '550e8400-e29b-41d4-a716-446655440000' }, 'Bearer svc-secret'),
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBe('ok')
    expect(json.data.webhook_attempts).toBe(1)
  })

  it('returns 500 instead of marking dispatched when entitlement lookup fails', async () => {
    const entChain = chain()
    ;(entChain.gt as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: null,
      error: { message: 'relation missing' },
    })
    mockFrom.mockReturnValueOnce(entChain)

    const res = await POST(
      makeReq({ signal_id: '550e8400-e29b-41d4-a716-446655440000' }, 'Bearer svc-secret'),
    )

    expect(res.status).toBe(500)
    expect(mockFrom).toHaveBeenCalledTimes(1)
  })

  it('does not send duplicate alerts when signal log already exists', async () => {
    const entChain = chain()
    ;(entChain.gt as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: [{ user_id: 'u1' }],
      error: null,
    })
    const subsChain = chain()
    ;(subsChain.eq as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: [{ user_id: 'u1', telegram_chat_id: 'chat-123', telegram_paused: false }],
      error: null,
    })
    const whChain = chain()
    ;(whChain.eq as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      data: [
        {
          id: 'wh1',
          user_id: 'u1',
          url: 'https://example.com/h',
          hmac_secret: 'sec',
          is_active: true,
        },
      ],
      error: null,
    })
    const duplicateLogChain = chain({
      insert: vi.fn().mockResolvedValue({ error: { code: '23505' } }),
    })
    const updateChain = chain({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })
    mockFrom
      .mockReturnValueOnce(entChain)
      .mockReturnValueOnce(subsChain)
      .mockReturnValueOnce(whChain)
      .mockReturnValueOnce(duplicateLogChain)
      .mockReturnValueOnce(duplicateLogChain)
      .mockReturnValueOnce(updateChain)

    const res = await POST(
      makeReq({ signal_id: '550e8400-e29b-41d4-a716-446655440000' }, 'Bearer svc-secret'),
    )
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.data.telegram_sent).toBe(0)
    expect(json.data.webhook_attempts).toBe(0)
    expect(mockSendTelegramMessage).not.toHaveBeenCalled()
    expect(mockPostWebhook).not.toHaveBeenCalled()
  })

  it('short-circuits when a signal was already dispatched', async () => {
    mockLoadSignal.mockResolvedValueOnce({
      signal: { ...mockSignal, dispatched_at: '2026-05-19T15:00:00.000Z' },
      match: mockMatch,
    })

    const res = await POST(
      makeReq({ signal_id: '550e8400-e29b-41d4-a716-446655440000' }, 'Bearer svc-secret'),
    )
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.data.already_dispatched).toBe(true)
    expect(mockFrom).not.toHaveBeenCalled()
  })
})
