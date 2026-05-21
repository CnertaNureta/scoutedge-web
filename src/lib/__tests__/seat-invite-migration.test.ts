import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

const migrationPath = path.resolve(
  process.cwd(),
  'supabase/migrations/20260605000001_seat_invite_policies.sql',
)
const migrationSource = fs.readFileSync(migrationPath, 'utf8')

describe('seat invite migration', () => {
  it('keeps invite acceptance inside the hardened security definer RPC', () => {
    expect(migrationSource).toContain('CREATE OR REPLACE FUNCTION public.accept_seat_invite')
    expect(migrationSource).toContain('SECURITY DEFINER')
    expect(migrationSource).toContain('SET search_path = public, auth')
    expect(migrationSource).toContain('FOR UPDATE OF s')
    expect(migrationSource).toContain("RETURN json_build_object('ok', false, 'error', 'entitlement_expired')")
  })

  it('does not let invitees directly update seat rows through RLS', () => {
    expect(migrationSource).toContain(
      'DROP POLICY IF EXISTS "entitlement_seats_update_owner_or_invitee"',
    )
    expect(migrationSource).toContain('CREATE POLICY "entitlement_seats_update_owner_revoke"')
    expect(migrationSource).toContain("status = 'revoked'")
    expect(migrationSource).not.toContain('assigned_user_id = auth.uid()')
    expect(migrationSource).not.toContain('lower(invited_email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))')
  })

  it('prevents duplicate active invites for the same email on one entitlement', () => {
    expect(migrationSource).toContain(
      'CREATE UNIQUE INDEX IF NOT EXISTS idx_entitlement_seats_active_invited_email_unique',
    )
    expect(migrationSource).toContain("WHERE invited_email IS NOT NULL AND status IN ('invited', 'active')")
  })
})
