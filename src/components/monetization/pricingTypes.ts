/**
 * Shared types for the 3-card pricing layout.
 */

export type BillingChoice = 'monthly' | 'annual'

/** Discrete seat counts offered on the Scout Pass for Teams card. */
export type TeamSeatChoice = 3 | 10

export interface AuthSession {
  access_token: string
}

/**
 * Anonymous user marker. `user` is sourced from `useAuth()` which returns a
 * Supabase `User | null`. The cards only need to know "is someone logged in",
 * never any field on the user, so we keep it `unknown` to avoid pulling in
 * the Supabase types here.
 */
export type MaybeUser = unknown
