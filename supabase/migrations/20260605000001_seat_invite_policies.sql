-- Seat invite/accept RLS policies + helper function for Scout Pass Studio (3 seats) / Syndicate (10 seats).
-- Follow-up to 20260601000001_pricing_repackaging.sql, which created the entitlement_seats table
-- but only added a SELECT policy. This migration adds INSERT/UPDATE policies and a SECURITY DEFINER
-- accept_seat_invite function for atomic invite acceptance.

-- 1. Composite index for invite lookup by email + status (the GET /api/seats query path).
CREATE INDEX IF NOT EXISTS idx_entitlement_seats_email_status
  ON entitlement_seats(lower(invited_email), status)
  WHERE invited_email IS NOT NULL;

-- 2. INSERT policy: owner of the entitlement can invite up to max_seats people.
-- WITH CHECK enforces both ownership AND that the current row count is below max_seats.
DO $$ BEGIN
  CREATE POLICY "entitlement_seats_insert_owner" ON entitlement_seats
    FOR INSERT WITH CHECK (
      EXISTS (
        SELECT 1
        FROM user_entitlements e
        WHERE e.id = entitlement_seats.entitlement_id
          AND e.user_id = auth.uid()
          AND e.valid_until > now()
          AND (
            SELECT COUNT(*) FROM entitlement_seats s
            WHERE s.entitlement_id = e.id
              AND s.status IN ('invited', 'active')
          ) < e.max_seats
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 3. UPDATE policy: owner can revoke seats; invited user can accept their own invite.
DO $$ BEGIN
  CREATE POLICY "entitlement_seats_update_owner_or_invitee" ON entitlement_seats
    FOR UPDATE USING (
      EXISTS (
        SELECT 1 FROM user_entitlements e
        WHERE e.id = entitlement_seats.entitlement_id
          AND e.user_id = auth.uid()
      )
      OR assigned_user_id = auth.uid()
      OR lower(invited_email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
    )
    WITH CHECK (
      EXISTS (
        SELECT 1 FROM user_entitlements e
        WHERE e.id = entitlement_seats.entitlement_id
          AND e.user_id = auth.uid()
      )
      OR assigned_user_id = auth.uid()
      OR lower(invited_email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 4. SECURITY DEFINER accept function — guards the state transition atomically.
CREATE OR REPLACE FUNCTION accept_seat_invite(p_invite_id uuid)
RETURNS json AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_seat record;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN json_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  SELECT s.id, s.entitlement_id, s.invited_email, s.assigned_user_id, s.status
  INTO v_seat
  FROM entitlement_seats s
  WHERE s.id = p_invite_id;

  IF NOT FOUND THEN
    RETURN json_build_object('ok', false, 'error', 'invite_not_found');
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

  UPDATE entitlement_seats
  SET status = 'active',
      assigned_user_id = v_user_id,
      activated_at = now()
  WHERE id = p_invite_id;

  RETURN json_build_object('ok', true, 'entitlement_id', v_seat.entitlement_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

REVOKE ALL ON FUNCTION accept_seat_invite(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION accept_seat_invite(uuid) TO authenticated;

COMMENT ON FUNCTION accept_seat_invite(uuid) IS
  'Atomically accept a seat invite. Validates caller email matches invited_email then sets status=active.';
