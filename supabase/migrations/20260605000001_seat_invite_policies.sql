-- Seat invite/accept RLS policies + helper function for Scout Pass Studio (3 seats) / Syndicate (10 seats).
-- Follow-up to 20260601000001_pricing_repackaging.sql, which created the entitlement_seats table
-- but only added a SELECT policy. This migration adds INSERT/UPDATE policies and a SECURITY DEFINER
-- accept_seat_invite function for atomic invite acceptance.

-- 1. Composite index for invite lookup by email + status (the GET /api/seats query path).
CREATE INDEX IF NOT EXISTS idx_entitlement_seats_email_status
  ON entitlement_seats(lower(invited_email), status)
  WHERE invited_email IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_entitlement_seats_active_invited_email_unique
  ON entitlement_seats(entitlement_id, lower(invited_email))
  WHERE invited_email IS NOT NULL AND status IN ('invited', 'active');

-- 2. INSERT policy: owner of the entitlement can invite up to max_seats people.
-- WITH CHECK enforces both ownership AND that the current row count is below max_seats.
DROP POLICY IF EXISTS "entitlement_seats_insert_owner" ON entitlement_seats;
CREATE POLICY "entitlement_seats_insert_owner" ON entitlement_seats
  FOR INSERT WITH CHECK (
    status = 'invited'
    AND invited_email IS NOT NULL
    AND assigned_user_id IS NULL
    AND activated_at IS NULL
    AND EXISTS (
      SELECT 1
      FROM user_entitlements e
      WHERE e.id = entitlement_seats.entitlement_id
        AND e.user_id = auth.uid()
        AND e.valid_until > now()
        AND e.max_seats > 1
        AND lower(entitlement_seats.invited_email) <> lower((SELECT email FROM auth.users WHERE id = auth.uid()))
        AND (
          SELECT COUNT(*) FROM entitlement_seats s
          WHERE s.entitlement_id = e.id
            AND s.status IN ('invited', 'active')
        ) < e.max_seats
    )
  );

-- 3. UPDATE policy: direct client updates are limited to owner revocation.
-- Invite acceptance goes through accept_seat_invite(), which validates the email
-- and performs the state transition as a SECURITY DEFINER function.
DROP POLICY IF EXISTS "entitlement_seats_update_owner_or_invitee" ON entitlement_seats;
DROP POLICY IF EXISTS "entitlement_seats_update_owner_revoke" ON entitlement_seats;
CREATE POLICY "entitlement_seats_update_owner_revoke" ON entitlement_seats
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_entitlements e
      WHERE e.id = entitlement_seats.entitlement_id
        AND e.user_id = auth.uid()
    )
  )
  WITH CHECK (
    status = 'revoked'
    AND EXISTS (
      SELECT 1 FROM user_entitlements e
      WHERE e.id = entitlement_seats.entitlement_id
        AND e.user_id = auth.uid()
    )
  );

-- 4. SECURITY DEFINER accept function — guards the state transition atomically.
CREATE OR REPLACE FUNCTION public.accept_seat_invite(p_invite_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_seat record;
  v_used_seats integer;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN json_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  SELECT
    s.id,
    s.entitlement_id,
    s.invited_email,
    s.assigned_user_id,
    s.status,
    e.valid_until,
    e.max_seats
  INTO v_seat
  FROM entitlement_seats s
  JOIN user_entitlements e ON e.id = s.entitlement_id
  WHERE s.id = p_invite_id
  FOR UPDATE OF s;

  IF NOT FOUND THEN
    RETURN json_build_object('ok', false, 'error', 'invite_not_found');
  END IF;

  IF v_seat.valid_until <= now() THEN
    RETURN json_build_object('ok', false, 'error', 'entitlement_expired');
  END IF;

  IF v_seat.status = 'active' AND v_seat.assigned_user_id = v_user_id THEN
    RETURN json_build_object('ok', true, 'already_active', true, 'entitlement_id', v_seat.entitlement_id);
  END IF;

  IF v_seat.status <> 'invited' THEN
    RETURN json_build_object('ok', false, 'error', 'invite_not_pending');
  END IF;

  IF v_seat.assigned_user_id IS NOT NULL AND v_seat.assigned_user_id <> v_user_id THEN
    RETURN json_build_object('ok', false, 'error', 'invite_belongs_to_other_user');
  END IF;

  IF v_seat.assigned_user_id IS NULL
     AND (v_seat.invited_email IS NULL OR lower(v_seat.invited_email) <> lower(v_user_email)) THEN
    RETURN json_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  SELECT COUNT(*)
  INTO v_used_seats
  FROM entitlement_seats s
  WHERE s.entitlement_id = v_seat.entitlement_id
    AND s.status IN ('invited', 'active');

  IF v_used_seats > v_seat.max_seats THEN
    RETURN json_build_object('ok', false, 'error', 'seat_limit_exceeded');
  END IF;

  UPDATE entitlement_seats
  SET status = 'active',
      assigned_user_id = v_user_id,
      activated_at = now()
  WHERE id = p_invite_id
    AND status = 'invited';

  RETURN json_build_object('ok', true, 'entitlement_id', v_seat.entitlement_id);
END;
$$;

REVOKE ALL ON FUNCTION public.accept_seat_invite(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_seat_invite(uuid) TO authenticated;

COMMENT ON FUNCTION public.accept_seat_invite(uuid) IS
  'Atomically accept a seat invite. Validates caller email matches invited_email then sets status=active.';
