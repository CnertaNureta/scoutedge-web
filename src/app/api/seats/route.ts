/**
 * GET /api/seats
 *
 * Returns two lists for the authenticated caller:
 *   - `owned`: seats attached to entitlements the caller owns (max_seats > 1)
 *   - `assigned`: seats where the caller is assigned_user_id (i.e., accepted invites they hold)
 *
 * Bearer-token auth, identical pattern to /api/checkout/route.ts.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

export interface SeatRow {
  id: string
  entitlement_id: string
  invited_email: string | null
  assigned_user_id: string | null
  status: 'invited' | 'active' | 'revoked'
  created_at: string
  activated_at: string | null
}

export interface OwnedSeatGroup {
  entitlement_id: string
  entitlement_type: string
  max_seats: number
  used: number
  remaining: number
  seats: SeatRow[]
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = authHeader.slice(7)
  const supabaseUser = getSupabaseForUser(token)
  const { data: { user }, error: authError } = await supabaseUser.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 })
  }

  const admin = getSupabaseAdmin()
  const nowIso = new Date().toISOString()

  const { data: ownedEnts, error: ownedErr } = await admin
    .from('user_entitlements')
    .select('id, entitlement_type, max_seats, valid_until')
    .eq('user_id', user.id)
    .gt('valid_until', nowIso)
    .gt('max_seats', 1)

  if (ownedErr) {
    console.error('Owned entitlements fetch error:', ownedErr)
    return NextResponse.json({ error: ownedErr.message }, { status: 500 })
  }

  const owned: OwnedSeatGroup[] = []
  if (ownedEnts && ownedEnts.length > 0) {
    const ids = ownedEnts.map((e) => e.id)
    const { data: seats, error: seatErr } = await admin
      .from('entitlement_seats')
      .select('id, entitlement_id, invited_email, assigned_user_id, status, created_at, activated_at')
      .in('entitlement_id', ids)
      .order('created_at', { ascending: true })

    if (seatErr) {
      console.error('Owned seats fetch error:', seatErr)
      return NextResponse.json({ error: seatErr.message }, { status: 500 })
    }

    const byEntitlement = new Map<string, SeatRow[]>()
    for (const s of (seats ?? []) as SeatRow[]) {
      const list = byEntitlement.get(s.entitlement_id) ?? []
      list.push(s)
      byEntitlement.set(s.entitlement_id, list)
    }

    for (const e of ownedEnts) {
      const seatsForEnt = byEntitlement.get(e.id) ?? []
      const used = seatsForEnt.filter((s) => s.status === 'invited' || s.status === 'active').length
      owned.push({
        entitlement_id: e.id,
        entitlement_type: e.entitlement_type,
        max_seats: e.max_seats,
        used,
        remaining: Math.max(0, e.max_seats - used),
        seats: seatsForEnt,
      })
    }
  }

  const { data: assigned, error: assignedErr } = await admin
    .from('entitlement_seats')
    .select('id, entitlement_id, invited_email, assigned_user_id, status, created_at, activated_at, user_entitlements!inner(entitlement_type, valid_until)')
    .eq('assigned_user_id', user.id)
    .eq('status', 'active')
    .gt('user_entitlements.valid_until', nowIso)

  if (assignedErr) {
    console.error('Assigned seats fetch error:', assignedErr)
    return NextResponse.json({ error: assignedErr.message }, { status: 500 })
  }

  return NextResponse.json({ owned, assigned: assigned ?? [] })
}
