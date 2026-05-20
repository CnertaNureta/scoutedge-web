import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetUser = vi.fn()
const mockFrom = vi.fn()

vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}))

import { GET } from '../roi/route'

function makeReq(token?: string): NextRequest {
  const headers = new Headers()
  if (token) headers.set('authorization', `Bearer ${token}`)
  return new NextRequest(new URL('http://localhost/api/scout/roi'), { headers })
}

function buildChain(impl: Record<string, unknown>) {
  const chain: Record<string, unknown> = {}
  for (const key of ['select', 'eq', 'gt', 'gte', 'in', 'order', 'limit', 'maybeSingle']) {
    chain[key] = vi.fn().mockReturnValue(chain)
  }
  Object.assign(chain, impl)
  return chain
}

describe('GET /api/scout/roi', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns 401 when no auth header', async () => {
    const res = await GET(makeReq())
    expect(res.status).toBe(401)
  })

  it('returns 401 when JWT is invalid', async () => {
    mockGetUser.mockResolvedValueOnce({ data: null, error: { message: 'invalid' } })
    const res = await GET(makeReq('bad'))
    expect(res.status).toBe(401)
  })

  it('computes ROI from log rows', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'u1' } }, error: null })
    const entChain = buildChain({
      maybeSingle: vi.fn().mockResolvedValue({
        data: { id: 'e1', entitlement_type: 'scout_pass', valid_until: '2099-01-01' },
        error: null,
      }),
    })
    const logRows = [
      {
        captured_odds: 2.0,
        outcome_correct: true,
        settled_at: '2026-05-01',
        signal: { edge_pct: 0.1 },
      },
      {
        captured_odds: 1.8,
        outcome_correct: false,
        settled_at: '2026-05-02',
        signal: { edge_pct: 0.05 },
      },
      {
        captured_odds: 2.2,
        outcome_correct: null,
        settled_at: null,
        signal: { edge_pct: 0.08 },
      },
    ]
    const logChain = buildChain({
      gte: vi.fn().mockResolvedValue({ data: logRows, error: null }),
    })
    mockFrom.mockReturnValueOnce(entChain).mockReturnValueOnce(logChain)
    const res = await GET(makeReq('tok'))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.total_signals).toBe(3)
    expect(json.data.settled_signals).toBe(2)
    expect(json.data.hit_rate).toBeCloseTo(0.5)
    // hypothetical_roi = ((2.0-1) + -1) / 2 = 0
    expect(json.data.hypothetical_roi).toBeCloseTo(0)
  })
})
