-- Pricing repackaging v2: adds recurring subscription support, seat-based scaling,
-- and Season Pass as the new recurring centerpiece between Tournament Pass and Scout Pass.
-- Phased rollout: schema lands now, UI flips on 2026-07-26 via date-gated pricing-config.

-- 1. Expand user_entitlements with subscription + seat columns
ALTER TABLE user_entitlements
  ADD COLUMN IF NOT EXISTS billing_period text
    CHECK (billing_period IN ('one_time', 'monthly', 'annual'))
    DEFAULT 'one_time',
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS stripe_price_id text,
  ADD COLUMN IF NOT EXISTS max_seats integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS auto_renew boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS canceled_at timestamptz,
  ADD COLUMN IF NOT EXISTS current_period_end timestamptz;

CREATE INDEX IF NOT EXISTS idx_user_entitlements_subscription
  ON user_entitlements(stripe_subscription_id)
  WHERE stripe_subscription_id IS NOT NULL;

-- 2. Expand entitlement_type CHECK to include 'season_pass'
ALTER TABLE user_entitlements
  DROP CONSTRAINT IF EXISTS entitlement_type_valid;
ALTER TABLE user_entitlements
  ADD CONSTRAINT entitlement_type_valid CHECK (
    entitlement_type IN (
      'match_pass',
      'team_pass',
      'tournament_pass',
      'scout_pass',
      'season_pass'
    )
  );

-- 3. Update user_profiles.subscription_tier to allow season_pass
ALTER TABLE user_profiles
  DROP CONSTRAINT IF EXISTS user_profiles_tier_valid;
ALTER TABLE user_profiles
  ADD CONSTRAINT user_profiles_tier_valid
  CHECK (subscription_tier IN (
    'free',
    'match_pass',
    'team_pass',
    'tournament_pass',
    'season_pass',
    'scout_pass',
    'pro'
  ));

-- 4. Update compute_subscription_tier to recognize season_pass
CREATE OR REPLACE FUNCTION compute_subscription_tier(p_user_id uuid)
RETURNS text AS $$
DECLARE
  tier text;
BEGIN
  SELECT
    CASE
      WHEN EXISTS (SELECT 1 FROM user_entitlements WHERE user_id = p_user_id AND entitlement_type = 'scout_pass' AND valid_until > now()) THEN 'scout_pass'
      WHEN EXISTS (SELECT 1 FROM user_entitlements WHERE user_id = p_user_id AND entitlement_type = 'season_pass' AND valid_until > now()) THEN 'season_pass'
      WHEN EXISTS (SELECT 1 FROM user_entitlements WHERE user_id = p_user_id AND entitlement_type = 'tournament_pass' AND valid_until > now()) THEN 'tournament_pass'
      WHEN EXISTS (SELECT 1 FROM user_entitlements WHERE user_id = p_user_id AND entitlement_type = 'team_pass' AND valid_until > now()) THEN 'team_pass'
      WHEN EXISTS (SELECT 1 FROM user_entitlements WHERE user_id = p_user_id AND entitlement_type = 'match_pass' AND valid_until > now()) THEN 'match_pass'
      ELSE 'free'
    END INTO tier;
  RETURN tier;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- 5. Lightweight seat assignment table for Scout Pass Studio (3 seats) / Syndicate (10 seats).
-- Not a full org model — owner buys, then invites by email; assigned_user_id binds on sign-in.
CREATE TABLE IF NOT EXISTS entitlement_seats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entitlement_id uuid NOT NULL REFERENCES user_entitlements(id) ON DELETE CASCADE,
  invited_email text,
  assigned_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL CHECK (status IN ('invited', 'active', 'revoked')) DEFAULT 'invited',
  created_at timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz,
  UNIQUE (entitlement_id, assigned_user_id)
);

CREATE INDEX IF NOT EXISTS idx_entitlement_seats_entitlement
  ON entitlement_seats(entitlement_id);
CREATE INDEX IF NOT EXISTS idx_entitlement_seats_assigned_user
  ON entitlement_seats(assigned_user_id)
  WHERE assigned_user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_entitlement_seats_email
  ON entitlement_seats(lower(invited_email))
  WHERE invited_email IS NOT NULL;

ALTER TABLE entitlement_seats ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "entitlement_seats_select_owner_or_seat" ON entitlement_seats
    FOR SELECT USING (
      assigned_user_id = auth.uid()
      OR entitlement_id IN (
        SELECT id FROM user_entitlements WHERE user_id = auth.uid()
      )
    );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

COMMENT ON TABLE entitlement_seats IS
  'Seats granted by Scout Pass Studio/Syndicate to invited users. Lightweight — no org/workspace model.';

-- 6. Migration offers ledger: tracks coupons issued to Tournament Pass holders post-cutover.
CREATE TABLE IF NOT EXISTS migration_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  offer_type text NOT NULL,
  stripe_promotion_code_id text,
  expires_at timestamptz NOT NULL,
  redeemed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, offer_type)
);

CREATE INDEX IF NOT EXISTS idx_migration_offers_user ON migration_offers(user_id);

ALTER TABLE migration_offers ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "migration_offers_select_own" ON migration_offers
    FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

COMMENT ON COLUMN user_entitlements.billing_period IS
  'one_time = legacy pass purchase; monthly/annual = subscription-mode pass (Season Pass, Scout Pass tiers)';
COMMENT ON COLUMN user_entitlements.max_seats IS
  '1 for Solo SKUs, 3 for Studio, 10 for Syndicate. Used with entitlement_seats for shared access.';
COMMENT ON COLUMN user_entitlements.current_period_end IS
  'For subscription rows: Stripe subscription current_period_end. Renewals extend valid_until to match.';
