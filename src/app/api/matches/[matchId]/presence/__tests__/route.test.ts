import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockRpc = vi.fn()
const mockFrom = vi.fn()
const mockUpsert = vi.fn()

vi.mock('@/lib/supabase-server', () => ({
  getSupabaseAdmin: () => ({ rpc: mockRpc }),
  getSupabaseForUser: () => ({ from: mockFrom }),
}))

vi.mock('@/lib/api-auth', () => ({
  withAuth: (handler: (req: NextRequest, user: { id: string }, accessToken: string) => Promise<Response>) => {
    return (req: NextRequest) => handler(req, { id: 'user-1' }, 'test-token')
  },
}))

import { GET, POST } from '../route'

function makeRequest(matchId: string, init?: ConstructorParameters<typeof NextRequest>[1]): NextRequest {
  return new NextRequest(`http://localhost:3847/api/matches/${matchId}/presence`, init)
}

describe('match presence route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFrom.mockReturnValue({ upsert: mockUpsert })
    mockRpc.mockResolvedValue({ data: 7, error: null })
    mockUpsert.mockResolvedValue({ error: null })
  })

  it('passes UUID match ids through to the viewer count RPC', async () => {
    const matchId = '018ff1b5-2f7b-7fd1-9b9d-7b14e84a0d9a'

    const res = await GET(makeRequest(matchId))

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ viewer_count: 7 })
    expect(mockRpc).toHaveBeenCalledWith('get_match_viewer_count', {
      p_match_id: matchId,
    })
  })

  it('upserts UUID match ids without numeric coercion', async () => {
    const matchId = '018ff1b5-2f7b-7fd1-9b9d-7b14e84a0d9a'

    const res = await POST(makeRequest(matchId, { method: 'POST' }))

    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual({ present: true })
    expect(mockFrom).toHaveBeenCalledWith('match_presence')
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        match_id: matchId,
        user_id: 'user-1',
      }),
      { onConflict: 'match_id,user_id' },
    )
  })
})
