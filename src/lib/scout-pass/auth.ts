import type { NextRequest } from 'next/server'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { getSupabaseForUser } from '@/lib/supabase-server'

export interface ScoutPassContext {
  user: User
  supabase: SupabaseClient
  token: string
}

/**
 * Validate the request bearer JWT and check for an active Scout Pass entitlement.
 *
 * Returns null on ANY failure (missing/malformed header, invalid JWT, no active
 * scout_pass row). Never throws — caller is responsible for the 401 response.
 *
 * Active is defined as user_entitlements.valid_until > NOW().
 */
export async function requireScoutPass(
  req: NextRequest,
): Promise<ScoutPassContext | null> {
  try {
    const authHeader = req.headers.get('authorization') ?? ''
    if (!authHeader.toLowerCase().startsWith('bearer ')) return null

    const token = authHeader.slice(7).trim()
    if (!token) return null

    const supabase = getSupabaseForUser(token)
    const { data: userData, error: userErr } = await supabase.auth.getUser()
    if (userErr || !userData?.user) return null

    const nowIso = new Date().toISOString()
    const { data: ent, error: entErr } = await supabase
      .from('user_entitlements')
      .select('id, entitlement_type, valid_until')
      .eq('user_id', userData.user.id)
      .eq('entitlement_type', 'scout_pass')
      .gt('valid_until', nowIso)
      .limit(1)
      .maybeSingle()

    if (entErr || !ent) return null

    return { user: userData.user, supabase, token }
  } catch {
    return null
  }
}
