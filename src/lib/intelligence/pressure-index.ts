import type { Player, Team } from '@/lib/types'
import { ratingToHundredScale } from './rating-scale'
import { computeBigGameFootprint } from './big-game-footprint'

// ── Tier thresholds (score 0..100) ────────────────────────────
const TIER_ICE_MIN = 80
const TIER_COOL_MIN = 60
const TIER_WARM_MIN = 40

// ── Factor weights (sum to 1.0) ───────────────────────────────
// v2 refined rules: 8 weighted factors with cross-module signal lookup.
const WEIGHTS = {
  experience: 0.16,
  form: 0.18,
  fitness: 0.12,
  morale: 0.12,
  archetypeFit: 0.06,
  bigGameTrack: 0.18,
  careerPhase: 0.1,
  selectionConfidence: 0.08,
} as const

// ── Age / career constants ────────────────────────────────────
const AGE_PEAK_MIN = 26
const AGE_PEAK_MAX = 31
const AGE_YOUNG_FLOOR = 18

// Position-specific peak windows (mirrors P10 CareerArc logic).
const POSITION_PEAK_AGE: Record<Player['position'], number> = {
  GK: 31,
  DEF: 29,
  MID: 28,
  FWD: 27,
}
const PEAK_WINDOW_RADIUS = 2
const ASCEND_DELTA = 4
const TRANSITION_DELTA = 3

// ── Experience normalization ──────────────────────────────────
const CAPS_PEAK = 80
const GOALS_BONUS_PER_GOAL = 0.5
const BIG_GAME_APPEARANCE_BONUS_MAX = 12 // saturates with curated history

// ── Form normalization ────────────────────────────────────────
const RATING_FORM_MIN = 50
const RATING_FORM_MAX = 95
const FORM_RECENCY_BONUS_FIT = 6
const FORM_RECENCY_PENALTY_INJURED = 14

// ── Fitness / morale ──────────────────────────────────────────
const FITNESS_BY_STATUS: Record<Player['fitnessStatus'], number> = {
  green: 92,
  amber: 60,
  red: 28,
}
const MORALE_SMOOTHING_PIVOT = 50
const MORALE_SMOOTHING_FACTOR = 0.85
const MORALE_DEFAULT = 55

// ── Big-game / curation thresholds ────────────────────────────
// We treat elite-rated or highly-capped players as having a "curated"
// big-game footprint (richer signal than pure synthesis).
const CURATED_RATING_THRESHOLD = 85
const CURATED_CAPS_THRESHOLD = 50
const BIG_GAME_SYNTHESIS_DAMPENER = 0.5

// ── Selection confidence ──────────────────────────────────────
const SELECTION_RISK_SCORE: Record<'low' | 'medium' | 'high', number> = {
  low: 88,
  medium: 55,
  high: 25,
}
const SELECTION_DEFAULT = 50

// ── Public types ──────────────────────────────────────────────
export type PressureTier = 'ice' | 'cool' | 'warm' | 'shaky'

export type PressureFactorKey =
  | 'experience'
  | 'form'
  | 'fitness'
  | 'morale'
  | 'archetypeFit'
  | 'bigGameTrack'
  | 'careerPhase'
  | 'selectionConfidence'

export type PressureConfidence = 'low' | 'medium' | 'high'

export interface PressureFactor {
  key: PressureFactorKey
  contribution: number
  weight: number
  label: string
}

export interface PressureIndexBreakdown {
  score: number
  tier: PressureTier
  factors: PressureFactor[]
  confidence: PressureConfidence
  modelVersion: 'v2-refined-rules'
  signalCount: number
  sourceCount: number
}

// Canonical order — tests assert this and the UI renders in this order.
const FACTOR_ORDER: PressureFactorKey[] = [
  'experience',
  'form',
  'fitness',
  'morale',
  'archetypeFit',
  'bigGameTrack',
  'careerPhase',
  'selectionConfidence',
]

// ── Helpers ───────────────────────────────────────────────────

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function ageMaturity(age: number): number {
  if (age >= AGE_PEAK_MIN && age <= AGE_PEAK_MAX) return 1
  if (age < AGE_PEAK_MIN) {
    const span = AGE_PEAK_MIN - AGE_YOUNG_FLOOR
    return clamp((age - AGE_YOUNG_FLOOR) / span, 0, 1)
  }
  const decline = (age - AGE_PEAK_MAX) * 0.04
  return clamp(1 - decline, 0.55, 1)
}

function isCuratedBigGame(player: Player): boolean {
  return (
    player.rating >= CURATED_RATING_THRESHOLD ||
    player.caps >= CURATED_CAPS_THRESHOLD
  )
}

// ── Factor compute fns ────────────────────────────────────────

function computeExperience(player: Player, bigGameAppearances: number): number {
  const capsScore = clamp((player.caps / CAPS_PEAK) * 100, 0, 100)
  const goalsBonus = clamp(player.goals * GOALS_BONUS_PER_GOAL, 0, 20)
  const bigGameBonus = clamp(bigGameAppearances, 0, BIG_GAME_APPEARANCE_BONUS_MAX)
  const maturity = ageMaturity(player.age)
  const raw = capsScore * 0.7 * maturity + goalsBonus + bigGameBonus
  return clamp(Math.round(raw + 14), 0, 100)
}

function computeForm(player: Player): number {
  const span = RATING_FORM_MAX - RATING_FORM_MIN
  const normalized = ((ratingToHundredScale(player.rating) - RATING_FORM_MIN) / span) * 100
  // Recency weighting via fitnessStatus: healthy = recent form trustworthy;
  // injured = downweight headline rating because we have less recent signal.
  let recencyAdjusted = normalized
  if (player.fitnessStatus === 'green') {
    recencyAdjusted += FORM_RECENCY_BONUS_FIT
  } else if (player.fitnessStatus === 'red') {
    recencyAdjusted -= FORM_RECENCY_PENALTY_INJURED
  }
  return clamp(Math.round(recencyAdjusted), 0, 100)
}

function computeFitness(player: Player): number {
  return FITNESS_BY_STATUS[player.fitnessStatus] ?? 70
}

function computeMorale(player: Player): number {
  if (
    typeof player.sentimentScore === 'number' &&
    Number.isFinite(player.sentimentScore) &&
    player.sentimentScore !== 0
  ) {
    // Smooth toward 50 — raw sentiment is noisy at the tails.
    const raw = clamp(player.sentimentScore, 0, 100)
    const smoothed =
      MORALE_SMOOTHING_PIVOT + (raw - MORALE_SMOOTHING_PIVOT) * MORALE_SMOOTHING_FACTOR
    return clamp(Math.round(smoothed), 0, 100)
  }
  return MORALE_DEFAULT
}

function computeArchetypeFit(team: Team): number {
  const morale = clamp(team.morale ?? 60, 0, 100)
  const stability = clamp(team.stability ?? 65, 0, 100)
  const blended = morale * 0.5 + stability * 0.5
  return clamp(Math.round(blended), 0, 100)
}

function computeBigGameTrack(player: Player, meanRating: number): number {
  // meanRating is on a 0..10 scale → map to 0..100.
  const raw = clamp(meanRating * 10, 0, 100)
  if (isCuratedBigGame(player)) {
    return Math.round(raw)
  }
  // Synthesis fallback: dampen contribution toward the neutral midline so it
  // doesn't dominate when we're effectively making the number up.
  const dampened = 50 + (raw - 50) * BIG_GAME_SYNTHESIS_DAMPENER
  return clamp(Math.round(dampened), 0, 100)
}

function computeCareerPhase(player: Player): number {
  const peak = POSITION_PEAK_AGE[player.position] ?? AGE_PEAK_MIN
  const delta = player.age - peak
  if (Math.abs(delta) <= PEAK_WINDOW_RADIUS) return 90 // peaking
  if (delta < -PEAK_WINDOW_RADIUS && delta >= -ASCEND_DELTA - PEAK_WINDOW_RADIUS) {
    return 70 // ascending
  }
  if (delta > PEAK_WINDOW_RADIUS && delta <= TRANSITION_DELTA + PEAK_WINDOW_RADIUS) {
    return 60 // transitioning
  }
  return 40 // declining (or pre-ascent youth)
}

function computeSelectionConfidence(player: Player): number {
  const risk = player.selectionRisk
  if (risk === 'low' || risk === 'medium' || risk === 'high') {
    return SELECTION_RISK_SCORE[risk]
  }
  return SELECTION_DEFAULT
}

function deriveTier(score: number): PressureTier {
  if (score >= TIER_ICE_MIN) return 'ice'
  if (score >= TIER_COOL_MIN) return 'cool'
  if (score >= TIER_WARM_MIN) return 'warm'
  return 'shaky'
}

function deriveConfidence(
  hasCuratedBigGame: boolean,
  hasSelectionRisk: boolean,
  hasSentiment: boolean,
): PressureConfidence {
  const signals = [hasCuratedBigGame, hasSelectionRisk, hasSentiment].filter(
    Boolean,
  ).length
  if (signals === 3) return 'high'
  if (signals >= 1) return 'medium'
  return 'low'
}

/**
 * Pure compute fn for the Pressure Index module.
 *
 * WHY: v2 refined rules over 8 weighted factors with cross-module signal
 * lookup (BigGameFootprint, selection risk, career phase). Full ML model
 * remains pending labels + training pipeline — the contract here stays
 * stable so the UI doesn't need to change when the model swaps in.
 */
export function computePressureIndex(
  player: Player,
  team: Team,
): PressureIndexBreakdown {
  const footprint = computeBigGameFootprint(player)
  const curated = isCuratedBigGame(player)
  const hasSelection = typeof player.selectionRisk === 'string'
  const hasSentiment =
    typeof player.sentimentScore === 'number' &&
    Number.isFinite(player.sentimentScore) &&
    player.sentimentScore !== 0

  const contributions: Record<PressureFactorKey, number> = {
    experience: computeExperience(player, footprint.signalCount),
    form: computeForm(player),
    fitness: computeFitness(player),
    morale: computeMorale(player),
    archetypeFit: computeArchetypeFit(team),
    bigGameTrack: computeBigGameTrack(player, footprint.meanRating),
    careerPhase: computeCareerPhase(player),
    selectionConfidence: computeSelectionConfidence(player),
  }

  const factors: PressureFactor[] = FACTOR_ORDER.map((key) => ({
    key,
    contribution: contributions[key],
    weight: WEIGHTS[key],
    label: key,
  }))

  const weightedSum = factors.reduce(
    (acc, f) => acc + f.contribution * f.weight,
    0,
  )
  const score = clamp(Math.round(weightedSum), 0, 100)
  const tier = deriveTier(score)
  const confidence = deriveConfidence(curated, hasSelection, hasSentiment)

  return {
    score,
    tier,
    factors,
    confidence,
    modelVersion: 'v2-refined-rules',
    signalCount: factors.length,
    sourceCount: 5,
  }
}
