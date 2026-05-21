/**
 * POST /api/seats/invite
 *
 * Body: { entitlementId: string, email: string }
 *
 * Validates: caller owns the entitlement, plan supports seats, max_seats not exceeded,
 * email isn't already invited / not the owner's own email.
 *
 * Returns the inserted seat row + an `acceptUrl` that the owner can copy/paste.
 */
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin, getSupabaseForUser } from '@/lib/supabase-server'

interface InviteBody {
  entitlementId?: string
  email?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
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

  let body: InviteBody
  try {
    body = (await req.json()) as InviteBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const entitlementId = body.entitlementId?.trim()
  const rawEmail = body.email?.trim().toLowerCase()
  if (!entitlementId) return NextResponse.json({ error: 'entitlementId required' }, { status: 400 })
  if (!rawEmail || !EMAIL_RE.test(rawEmail)) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
  }
  if (rawEmail === user.email?.toLowerCase()) {
    return NextResponse.json({ error: 'Cannot invite yourself' }, { status: 400 })
  }

  const admin = getSupabaseAdmin()
  const nowIso = new Date().toISOString()

  const { data: ent, error: entErr } = await admin
    .from('user_entitlements')
    .select('id, user_id, max_seats, valid_until')
    .eq('id', entitlementId)
    .maybeSingle()

  if (entErr) {
    console.error('Invite: entitlement lookup error', entErr)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500 })
  }
  if (!ent || ent.user_id !== user.id) {
    return NextResponse.json({ error: 'Entitlement not found' }, { status: 404 })
  }
  if (ent.valid_until <= nowIso) {
    return NextResponse.json({ error: 'Entitlement expired' }, { status: 410 })
  }
  if (!ent.max_seats || ent.max_seats <= 1) {
    return NextResponse.json({ error: 'This plan does not support seat invites' }, { status: 400 })
  }

  const { data: existing, error: existingErr } = await admin
    .from('entitlement_seats')
    .select('id, status, invited_email')
    .eq('entitlement_id', entitlementId)
    .in('status', ['invited', 'active'])

  if (existingErr) {
    console.error('Invite: existing seats lookup error', existingErr)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500 })
  }

  const used = existing?.length ?? 0
  if (used >= ent.max_seats) {
    return NextResponse.json({ error: 'All seats are already assigned' }, { status: 409 })
  }
  if ((existing ?? []).some((s) => (s.invited_email ?? '').toLowerCase() === rawEmail)) {
    return NextResponse.json({ error: 'This email is already invited' }, { status: 409 })
  }

  const { data: inserted, error: insertErr } = await admin
    .from('entitlement_seats')
    .insert({
      entitlement_id: entitlementId,
      invited_email: rawEmail,
      status: 'invited',
    })
    .select('id, entitlement_id, invited_email, assigned_user_id, status, created_at, activated_at')
    .single()

  if (insertErr || !inserted) {
    console.error('Invite: insert error', insertErr)
    return NextResponse.json({ error: 'Failed to create invite' }, { status: 500 })
  }

  const origin = req.headers.get('origin') ?? ''
  const acceptUrl = `${origin}/accept-seat?invite=${inserted.id}`

  return NextResponse.json({ seat: inserted, acceptUrl })
}
