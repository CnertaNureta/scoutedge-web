import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ entitlements: [] })
  }

  const token = authHeader.slice(7)
  const supabaseUser = getSupabaseForUser(token)
  const { data: { user }, error: authError } = await supabaseUser.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ entitlements: [] })
  }

  const admin = getSupabaseAdmin()
  const nowIso = new Date().toISOString()

  const { data, error } = await admin
    .from('user_entitlements')
    .select('id, entitlement_type, scope, valid_from, valid_until, max_seats')
    .eq('user_id', user.id)
    .gt('valid_until', nowIso)

  if (error) {
    console.error('Entitlements query error:', error)
    return NextResponse.json({ entitlements: [], error: error.message }, { status: 500 })
  }

  // Shared entitlements: caller holds an ACTIVE seat on someone else's entitlement.
  // Expanded into the same list so hasAccess() needs no seat awareness.
  const { data: seatRows, error: seatError } = await admin
    .from('entitlement_seats')
    .select('entitlement_id, user_entitlements!inner(id, entitlement_type, scope, valid_from, valid_until, max_seats)')
    .eq('assigned_user_id', user.id)
    .eq('status', 'active')
    .gt('user_entitlements.valid_until', nowIso)

  if (seatError) {
    console.error('Shared entitlements query error:', seatError)
  }

  type SeatJoinRow = {
    entitlement_id: string
    user_entitlements: {
      id: string
      entitlement_type: string
      scope: string | null
      valid_from: string
      valid_until: string
      max_seats: number
    } | null
  }

  const shared = (seatRows as SeatJoinRow[] | null ?? [])
    .map((row) => row.user_entitlements)
    .filter((e): e is NonNullable<SeatJoinRow['user_entitlements']> => Boolean(e))
    .map((e) => ({ ...e, shared_via_seat: true }))

  const ownedIds = new Set((data ?? []).map((e) => e.id))
  const merged = [...(data ?? []), ...shared.filter((e) => !ownedIds.has(e.id))]

  return NextResponse.json({ entitlements: merged })
}
