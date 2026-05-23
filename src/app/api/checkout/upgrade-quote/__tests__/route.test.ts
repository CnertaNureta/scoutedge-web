import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetUser = vi.fn()

const mockFrom = vi.fn()
vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({
    auth: { getUser: mockGetUser },
  }),
}))

import { GET } from '../route'

const TOURNAMENT_PASS_SUNSET_ISO = '2026-07-26T00:00:00Z'

function makeRequest(target: string | null): NextRequest {
  const headers = new Headers({
    authorization: 'Bearer valid-token',
  })
  const url = target
    ? `http://localhost:3847/api/checkout/upgrade-quote?target=${encodeURIComponent(target)}`
    : 'http://localhost:3847/api/checkout/upgrade-quote'
  return new NextRequest(new URL(url), { method: 'GET', headers })
}

function primeEntitlementsList(rows: unknown[]) {
  const chain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    gt: vi.fn().mockResolvedValue({ data: rows, error: null }),
  }
  mockFrom.mockReturnValue(chain)
  return chain
}

describe('GET /api/checkout/upgrade-quote — isSkuActive gate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({
      data: { user: { id: 'u1', email: 'test@test.com' } },
      error: null,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns 200 for tournament_pass when current date is before sunset', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-25T23:00:00Z'))

    primeEntitlementsList([])

    const res = await GET(makeRequest('tournament_pass'))
    expect(res.status).toBe(200)
    const json = await res.json()
    // computeUpgradeCredit returns a quote object with creditCents.
    expect(json).toHaveProperty('creditCents')
  })

  it('returns 410 for tournament_pass at the sunset boundary', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(TOURNAMENT_PASS_SUNSET_ISO))

    primeEntitlementsList([])

    const res = await GET(makeRequest('tournament_pass'))
    expect(res.status).toBe(410)
    const json = await res.json()
    expect(json.error).toBe('SKU no longer available for purchase')
  })

  it('returns 410 for tournament_pass on a date past sunset', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-01T00:00:00Z'))

    primeEntitlementsList([])

    const res = await GET(makeRequest('tournament_pass'))
    expect(res.status).toBe(410)
  })

  it('returns 200 for scout_pass regardless of date', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-01T00:00:00Z'))

    primeEntitlementsList([])

    const res = await GET(makeRequest('scout_pass'))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json).toHaveProperty('creditCents')
  })

  it('returns 400 for an unknown target (existing path unchanged)', async () => {
    const res = await GET(makeRequest('invalid_pass'))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Invalid target pass')
  })

  it('returns 400 when target query param is missing', async () => {
    const res = await GET(makeRequest(null))
    expect(res.status).toBe(400)
  })
})
