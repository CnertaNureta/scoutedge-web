import { NextRequest } from 'next/server'
import { requireScoutPass } from '@/lib/scout-pass/auth'
import { apiError, apiSuccess } from '@/lib/api-v1/response'

export const dynamic = 'force-dynamic'

interface RoiLogRow {
  captured_odds: number
  outcome_correct: boolean | null
  settled_at: string | null
  signal: { edge_pct: number } | { edge_pct: number }[] | null
}

interface RoiPayload {
  hit_rate: number | null
  avg_edge_pct: number | null
  hypothetical_roi: number | null
  total_signals: number
  settled_signals: number
}

function readEdge(row: RoiLogRow): number | null {
  const s = row.signal
  if (!s) return null
  const obj = Array.isArray(s) ? s[0] : s
  return obj?.edge_pct ?? null
}

/** GET — 30-day ROI summary for the authenticated user. */
export async function GET(req: NextRequest) {
  const ctx = await requireScoutPass(req)
  if (!ctx) return apiError('unauthorized', 401)

  const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await ctx.supabase
    .from('scout_signal_log')
    .select(
      'captured_odds, outcome_correct, settled_at, signal:scout_edge_signals!signal_id(edge_pct)',
    )
    .eq('user_id', ctx.user.id)
    .gte('created_at', cutoff)

  if (error) return apiError('Failed to compute ROI', 500)

  const rows = (data ?? []) as RoiLogRow[]
  const settled = rows.filter((r) => r.settled_at !== null)
  const correct = settled.filter((r) => r.outcome_correct === true)

  const edges = rows.map(readEdge).filter((e): e is number => e !== null)
  const avgEdge = edges.length
    ? edges.reduce((sum, e) => sum + Number(e), 0) / edges.length
    : null

  const hitRate = settled.length ? correct.length / settled.length : null

  // hypothetical flat-stake ROI: per settled signal, profit = (odds-1) on win, -1 on loss
  const hypotheticalRoi = settled.length
    ? settled.reduce((acc, r) => {
        const odds = Number(r.captured_odds)
        return acc + (r.outcome_correct === true ? odds - 1 : -1)
      }, 0) / settled.length
    : null

  const payload: RoiPayload = {
    hit_rate: hitRate,
    avg_edge_pct: avgEdge,
    hypothetical_roi: hypotheticalRoi,
    total_signals: rows.length,
    settled_signals: settled.length,
  }
  return apiSuccess(payload)
}
