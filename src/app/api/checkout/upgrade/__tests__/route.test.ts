import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetUser = vi.fn()
const mockCustomersCreate = vi.fn()
const mockCheckoutSessionsCreate = vi.fn()
const mockCouponsCreate = vi.fn()
const mockPromotionCodesCreate = vi.fn()

vi.mock('@/lib/stripe', () => ({
  getStripe: () => ({
    customers: { create: mockCustomersCreate },
    checkout: { sessions: { create: mockCheckoutSessionsCreate } },
    coupons: { create: mockCouponsCreate },
    promotionCodes: { create: mockPromotionCodesCreate },
  }),
  PASS_PRICE_MAP: {
    match_pass: 'price_match_test',
    team_pass: 'price_team_test',
    tournament_pass: 'price_tournament_test',
    scout_pass: 'price_scout_test',
  },
}))

const mockFrom = vi.fn()
vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ from: mockFrom }),
  getSupabaseForUser: () => ({
    auth: { getUser: mockGetUser },
  }),
}))

import { POST } from '../route'

const TOURNAMENT_PASS_SUNSET_ISO = '2026-07-26T00:00:00Z'

function makeRequest(body: unknown): NextRequest {
  const headers = new Headers({
    'content-type': 'application/json',
    authorization: 'Bearer valid-token',
    origin: 'https://kickoracle.com',
  })
  return new NextRequest(
    new URL('http://localhost:3847/api/checkout/upgrade'),
    {
      method: 'POST',
      body: JSON.stringify(body),
      headers,
    },
  )
}

interface FromCall {
  table: string
  chain: ReturnType<typeof buildChain>
}

function buildChain(opts: {
  selectResult?: { data: unknown; error: { message: string } | null }
  singleResult?: { data: unknown; error: { message: string } | null }
}) {
  const chain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    gt: vi.fn().mockImplementation(() => {
      if (opts.selectResult) {
        // For lists (entitlements lookup), `await` on the builder resolves to the select payload.
        return Promise.resolve(opts.selectResult)
      }
      return chain
    }),
    maybeSingle: vi.fn().mockResolvedValue(
      opts.singleResult ?? { data: null, error: null },
    ),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
    update: vi.fn().mockReturnThis(),
  }
  return chain
}

function primeSupabase(opts: {
  existing?: unknown
  entitlements?: unknown[]
  profile?: { stripe_customer_id: string } | null
}) {
  // Order of `from` calls inside POST:
  //  1. user_entitlements (existing dupe check — maybeSingle)
  //  2. user_entitlements (entitlements list for credit — list)
  //  3. user_profiles (single)
  //  4. user_profiles (update, when no customer id)
  const calls: FromCall[] = []
  let invocation = 0
  mockFrom.mockImplementation((table: string) => {
    invocation += 1
    if (table === 'user_entitlements' && invocation === 1) {
      const chain = buildChain({
        singleResult: { data: opts.existing ?? null, error: null },
      })
      calls.push({ table, chain })
      return chain
    }
    if (table === 'user_entitlements' && invocation === 2) {
      const chain = buildChain({
        selectResult: { data: opts.entitlements ?? [], error: null },
      })
      calls.push({ table, chain })
      return chain
    }
    if (table === 'user_profiles') {
      const chain = buildChain({})
      chain.single.mockResolvedValue({
        data: opts.profile ?? { stripe_customer_id: 'cus_existing' },
        error: null,
      })
      calls.push({ table, chain })
      return chain
    }
    const chain = buildChain({})
    calls.push({ table, chain })
    return chain
  })
  return calls
}

describe('POST /api/checkout/upgrade — isSkuActive gate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({
      data: { user: { id: 'u1', email: 'test@test.com' } },
      error: null,
    })
    mockCheckoutSessionsCreate.mockResolvedValue({
      id: 'cs_test',
      url: 'https://checkout.stripe.com/cs_test',
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns 200 for tournament_pass when current date is before sunset', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-25T23:00:00Z'))

    primeSupabase({ existing: null, entitlements: [] })

    const res = await POST(makeRequest({ targetPass: 'tournament_pass' }))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.url).toBe('https://checkout.stripe.com/cs_test')
  })

  it('returns 410 for tournament_pass once sunset date has passed', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(TOURNAMENT_PASS_SUNSET_ISO))

    primeSupabase({ existing: null, entitlements: [] })

    const res = await POST(makeRequest({ targetPass: 'tournament_pass' }))
    expect(res.status).toBe(410)
    const json = await res.json()
    expect(json.error).toBe('SKU no longer available for purchase')
    expect(mockCheckoutSessionsCreate).not.toHaveBeenCalled()
  })

  it('returns 410 for tournament_pass on a date well past sunset', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-01T00:00:00Z'))

    primeSupabase({ existing: null, entitlements: [] })

    const res = await POST(makeRequest({ targetPass: 'tournament_pass' }))
    expect(res.status).toBe(410)
  })

  it('returns 200 for scout_pass regardless of date (Tournament-only sunset)', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-01T00:00:00Z'))

    primeSupabase({ existing: null, entitlements: [] })

    const res = await POST(makeRequest({ targetPass: 'scout_pass' }))
    expect(res.status).toBe(200)
    expect(mockCheckoutSessionsCreate).toHaveBeenCalled()
  })

  it('returns 400 for an invalid targetPass (pre-existing path unchanged)', async () => {
    primeSupabase({})
    const res = await POST(makeRequest({ targetPass: 'invalid_pass' }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.error).toBe('Invalid upgrade target')
  })
})
