import { NextRequest } from 'next/server'
import { requireScoutPass } from '@/lib/scout-pass/auth'
import { apiError, apiSuccess } from '@/lib/api-v1/response'

export const dynamic = 'force-dynamic'

const SIGNAL_LOG_SELECT = `
  id, channel, captured_odds, outcome_correct, settled_at, created_at,
  signal:scout_edge_signals!signal_id(
    id, match_id, signal_type, market, outcome,
    model_prob, bookmaker_prob, edge_pct,
    best_odds, best_bookmaker, severity, dispatched_at, created_at
  )
`

/** GET — Last 50 signals dispatched to the authenticated Scout Pass user. */
export async function GET(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  const { data, error } = await ctx.supabase
    .from('scout_signal_log')
    .select(SIGNAL_LOG_SELECT)
    .eq('user_id', ctx.user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return apiError('Failed to fetch signals', 500)

  const rows = data ?? []
  return apiSuccess(rows, { total: rows.length, page: 1, limit: 50 })
}
