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

import { GET } from '../signals/route'

function makeReq(token?: string): NextRequest {
  const headers = new Headers()
  if (token) headers.set('authorization', `Bearer ${token}`)
  return new NextRequest(new URL('http://localhost/api/scout/signals'), { headers })
}

function buildChain(impl: Record<string, unknown>) {
  const chain: Record<string, unknown> = {}
  for (const key of [
    'select',
    'eq',
    'gt',
    'gte',
    'in',
    'order',
    'limit',
    'maybeSingle',
    'single',
  ]) {
    chain[key] = vi.fn().mockReturnValue(chain)
  }
  Object.assign(chain, impl)
  return chain
}

describe('GET /api/scout/signals', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 401 when no auth header', async () => {
    const res = await GET(makeReq())
    expect(res.status).toBe(401)
  })

  it('returns 401 when entitlement check fails', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'u1' } }, error: null })
    const entChain = buildChain({
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    })
    mockFrom.mockReturnValueOnce(entChain)
    const res = await GET(makeReq('tok'))
    expect(res.status).toBe(401)
  })

  it('returns signal log rows on happy path', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: { id: 'u1' } }, error: null })
    const entChain = buildChain({
      maybeSingle: vi.fn().mockResolvedValue({
        data: { id: 'e1', entitlement_type: 'scout_pass', valid_until: '2099-01-01' },
        error: null,
      }),
    })
    const logChain = buildChain({
      limit: vi
        .fn()
        .mockResolvedValue({ data: [{ id: 'log1' }, { id: 'log2' }], error: null }),
    })
    mockFrom.mockReturnValueOnce(entChain).mockReturnValueOnce(logChain)
    const res = await GET(makeReq('tok'))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.status).toBe('ok')
    expect(json.data).toHaveLength(2)
  })
})
