/**
 * Curated tournament-winner probabilities for top WC2026 contenders.
 *
 * Used by `getMarketIntel` (src/lib/data-service.ts) as a fallback when the
 * rules-based heuristic produces a null `modelEdge` for major teams, so that
 * the `MarketModelSpread` component renders meaningful content instead of an
 * empty state for the teams users care about most.
 *
 * Pattern mirrors `src/data/chemistry-pairs.json` (commit 153d77f) —
 * a manually-curated override layer that supplements the synthesized base.
 *
 * Values are KickOracle model probabilities (0..1) of winning the tournament,
 * NOT outcomes. Realistic spread:
 *   - Top favorites (Brazil/Argentina/France/England): 11-14%
 *   - Strong contenders (Spain/Germany/Portugal/Netherlands): 5-9%
 *   - Outside shots (USA/Mexico/Belgium/Japan/Croatia): 3-5%
 *
 * Refresh quarterly as the model recalibrates and squads evolve.
 */

export interface ModelEdgeOverride {
  /** KickOracle model probability of winning the tournament (0..1). */
  ourProbability: number
}

export const MODEL_EDGE_OVERRIDES: Readonly<Record<string, ModelEdgeOverride>> = {
  brazil: { ourProbability: 0.14 },
  argentina: { ourProbability: 0.12 },
  france: { ourProbability: 0.13 },
  england: { ourProbability: 0.11 },
  spain: { ourProbability: 0.09 },
  germany: { ourProbability: 0.07 },
  portugal: { ourProbability: 0.06 },
  netherlands: { ourProbability: 0.05 },
  usa: { ourProbability: 0.04 },
  mexico: { ourProbability: 0.04 },
  belgium: { ourProbability: 0.04 },
  japan: { ourProbability: 0.03 },
  croatia: { ourProbability: 0.03 },
} as const

export function getModelEdgeOverride(teamSlug: string): ModelEdgeOverride | undefined {
  return MODEL_EDGE_OVERRIDES[teamSlug]
}
