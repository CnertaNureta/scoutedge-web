import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockFrom = vi.fn()

vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({ from: mockFrom }),
}))

// Stub out network calls
vi.mock('@/lib/scout-pass/dispatch', async (orig) => {
  const actual = await orig<typeof import('@/lib/scout-pass/dispatch')>()
  return {
    ...actual,
    postWebhook: vi.fn().mockResolvedValue({
      webhookId: 'wh1',
      signalId: 'sig1',
      httpStatus: 200,
      errorMsg: null,
      delivered: true,
    }),
    sendTelegramMessage: vi.fn().mockResolvedValue({ ok: true }),
    loadSignal: vi.fn().mockResolvedValue({
      signal: {
        id: 'sig1',
        match_id: '550e8400-e29b-41d4-a716-446655440000',
        signal_type: 'pre_match_edge',
        market: 'h2h',
        outcome: 'home',
        model_prob: 0.6,
        bookmaker_prob: 0.5,
        edge_pct: 0.1,
        best_odds: 2.0,
        best_bookmaker: 'pinnacle',
        severity: 'high',
        dispatched_at: null,
      },
      match: { kickoff_utc: '2026-06-21T19:00:00Z', home_team_name: 'A', away_team_name: 'B' },
    }),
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
      .mockReturnValue(insertChain) // any subsequent inserts
    // The final update call also returns insertChain — but its `.update().eq()` chain
    // must resolve; insertChain.eq returns insertChain (the chain object), which is
    // thenable-friendly here because we don't await its non-resolved value.
    mockFrom.mockReturnValueOnce(updateChain)

    const res = await POST(
      makeReq({ signal_id: '550e8400-e29b-41d4-a716-446655440000' }, 'Bearer svc-secret'),
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBe('ok')
    expect(json.data.webhook_attempts).toBe(1)
  })
})
