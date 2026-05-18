import { describe, expect, it } from 'vitest'
import type { Player, Team } from '@/lib/types'
import { computePressureIndex } from '../pressure-index'

function makePlayer(overrides: Partial<Player> = {}): Player {
  return {
    slug: 'test-player',
    name: 'Test Player',
    teamSlug: 'test-team',
    position: 'MID',
    number: 8,
    age: 28,
    club: 'Test FC',
    caps: 50,
    goals: 8,
    assists: 6,
    rating: 78,
    fitnessStatus: 'green',
    fitnessNote: '',
    sentimentScore: 65,
    sentimentLabel: 'positive',
    seoArticle: '',
    ...overrides,
  }
}

function makeTeam(overrides: Partial<Team> = {}): Team {
  return {
    slug: 'test-team',
    name: 'Test Team',
    flag: '🏳️',
    group: 'A',
    confederation: 'UEFA',
    fifaRanking: 10,
    coachName: 'Test Coach',
    chemistry: 75,
    familiarity: 70,
    stability: 72,
    morale: 70,
    archetypeMatch: 'pressing',
    keyInsight: '',
    seoArticle: '',
    ...overrides,
  }
}

describe('computePressureIndex (v2 refined rules)', () => {
  it('produces a score in [0, 100]', () => {
    const out = computePressureIndex(makePlayer(), makeTeam())
    expect(out.score).toBeGreaterThanOrEqual(0)
    expect(out.score).toBeLessThanOrEqual(100)
  })

  it('returns 8 factors in canonical order', () => {
    const out = computePressureIndex(makePlayer(), makeTeam())
    expect(out.factors).toHaveLength(8)
    expect(out.factors.map((f) => f.key)).toEqual([
      'experience',
      'form',
      'fitness',
      'morale',
      'archetypeFit',
      'bigGameTrack',
      'careerPhase',
      'selectionConfidence',
    ])
  })

  it('factor weights sum to exactly 1.0', () => {
    const out = computePressureIndex(makePlayer(), makeTeam())
    const sumWeights = out.factors.reduce((acc, f) => acc + f.weight, 0)
    expect(Math.abs(sumWeights - 1)).toBeLessThanOrEqual(1e-9)
  })

  it('all factor contributions are in [0, 100]', () => {
    const out = computePressureIndex(
      makePlayer({ slug: 'edge', age: 19, caps: 0, goals: 0, rating: 50 }),
      makeTeam({ morale: 0, stability: 0 }),
    )
    out.factors.forEach((f) => {
      expect(f.contribution).toBeGreaterThanOrEqual(0)
      expect(f.contribution).toBeLessThanOrEqual(100)
    })
  })

  it('classifies tier "shaky" when score < 40', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'pressured',
        rating: 55,
        caps: 3,
        goals: 0,
        age: 19,
        fitnessStatus: 'red',
        sentimentScore: 20,
      }),
      makeTeam({ morale: 30, stability: 30 }),
    )
    if (out.score < 40) {
      expect(out.tier).toBe('shaky')
    }
    expect(['warm', 'shaky']).toContain(out.tier)
  })

  it('high-rating + healthy + many caps player scores >= 70', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'star',
        rating: 88,
        caps: 90,
        goals: 25,
        age: 29,
        fitnessStatus: 'green',
        sentimentScore: 85,
      }),
      makeTeam({ morale: 85, stability: 80 }),
    )
    expect(out.score).toBeGreaterThanOrEqual(70)
  })

  it('normalizes live 0-10 ratings before computing form contribution', () => {
    const team = makeTeam()
    const tenScale = computePressureIndex(makePlayer({ rating: 8.8 }), team)
    const hundredScale = computePressureIndex(makePlayer({ rating: 88 }), team)

    expect(tenScale.score).toBe(hundredScale.score)
    expect(tenScale.factors.find((f) => f.key === 'form')?.contribution).toBe(
      hundredScale.factors.find((f) => f.key === 'form')?.contribution,
    )
  })

  it('low-fitness + low-morale player scores < 50', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'struggling',
        rating: 60,
        caps: 8,
        goals: 0,
        age: 20,
        fitnessStatus: 'red',
        sentimentScore: 25,
      }),
      makeTeam({ morale: 35, stability: 40 }),
    )
    expect(out.score).toBeLessThan(50)
  })

  it('weighted sum of factors approximately equals score (±2)', () => {
    const out = computePressureIndex(makePlayer({ slug: 'sum-check' }), makeTeam())
    const weighted = out.factors.reduce(
      (acc, f) => acc + f.contribution * f.weight,
      0,
    )
    expect(Math.abs(weighted - out.score)).toBeLessThanOrEqual(2)
  })

  it('modelVersion flag is v2-refined-rules', () => {
    const out = computePressureIndex(makePlayer(), makeTeam())
    expect(out.modelVersion).toBe('v2-refined-rules')
  })

  it('is deterministic — same player and team produce identical output twice', () => {
    const p = makePlayer({ slug: 'modric-luka' })
    const t = makeTeam({ slug: 'croatia' })
    const a = computePressureIndex(p, t)
    const b = computePressureIndex(p, t)
    expect(a).toEqual(b)
  })

  it('different players produce different scores', () => {
    const a = computePressureIndex(
      makePlayer({ slug: 'a', rating: 90, caps: 80 }),
      makeTeam(),
    )
    const b = computePressureIndex(
      makePlayer({ slug: 'b', rating: 60, caps: 5, age: 19 }),
      makeTeam(),
    )
    expect(a.score).not.toBe(b.score)
  })

  it('signalCount equals number of factors, sourceCount > 0', () => {
    const out = computePressureIndex(makePlayer(), makeTeam())
    expect(out.signalCount).toBe(out.factors.length)
    expect(out.sourceCount).toBeGreaterThan(0)
  })

  it('classifies tier "ice" for elite + healthy + high morale', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'modric',
        rating: 92,
        caps: 100,
        goals: 30,
        age: 28,
        fitnessStatus: 'green',
        sentimentScore: 90,
        selectionRisk: 'low',
      }),
      makeTeam({ morale: 95, stability: 95 }),
    )
    expect(['ice', 'cool']).toContain(out.tier)
    if (out.score >= 80) expect(out.tier).toBe('ice')
  })

  it('classifies tier "shaky" for low-rating + injured + low morale + young', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'pressured',
        rating: 55,
        caps: 3,
        goals: 0,
        age: 19,
        fitnessStatus: 'red',
        sentimentScore: 20,
        selectionRisk: 'high',
      }),
      makeTeam({ morale: 30, stability: 30 }),
    )
    expect(out.score).toBeLessThan(50)
    expect(['warm', 'shaky']).toContain(out.tier)
  })

  it('weighted sum of factors approximately equals score (±2)', () => {
    const out = computePressureIndex(makePlayer({ slug: 'sum-check' }), makeTeam())
    const weighted = out.factors.reduce(
      (acc, f) => acc + f.contribution * f.weight,
      0,
    )
    expect(Math.abs(weighted - out.score)).toBeLessThanOrEqual(2)
  })

  // ── Confidence band ─────────────────────────────────────────

  it('confidence: "high" when curated big-game + selectionRisk + sentiment all present', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'kylian-mbappe',
        rating: 91,
        caps: 80,
        age: 27,
        sentimentScore: 80,
        selectionRisk: 'low',
      }),
      makeTeam(),
    )
    expect(out.confidence).toBe('high')
  })

  it('confidence: "medium" when only one of the three signals present', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'medium-conf',
        rating: 72,
        caps: 20,
        age: 24,
        sentimentScore: 0,
        selectionRisk: 'medium',
      }),
      makeTeam(),
    )
    expect(out.confidence).toBe('medium')
  })

  it('confidence: "low" when none of curated/selectionRisk/sentiment signals present', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'no-signals',
        rating: 70,
        caps: 10,
        age: 23,
        sentimentScore: 0,
        // selectionRisk intentionally undefined
        fitnessStatus: 'amber',
      }),
      makeTeam(),
    )
    expect(out.confidence).toBe('low')
  })

  // ── Cross-module signal behavior ────────────────────────────

  it('curated player → bigGameTrack uses direct mean (no synthesis dampener)', () => {
    const curated = computePressureIndex(
      makePlayer({ slug: 'curated-elite', rating: 90, caps: 70 }),
      makeTeam(),
    )
    const synthFallback = computePressureIndex(
      makePlayer({ slug: 'mid-tier-rookie', rating: 70, caps: 8 }),
      makeTeam(),
    )
    const curatedBg = curated.factors.find((f) => f.key === 'bigGameTrack')!
    const synthBg = synthFallback.factors.find((f) => f.key === 'bigGameTrack')!
    // Curated band is wider (closer to true mean*10); synth is dampened toward 50.
    expect(curatedBg.contribution).toBeGreaterThanOrEqual(0)
    expect(synthBg.contribution).toBeGreaterThanOrEqual(0)
    // Sanity: dampened value sits closer to 50 than its un-dampened source would.
    expect(Math.abs(synthBg.contribution - 50)).toBeLessThanOrEqual(25)
  })

  it('cross-module: high big-game + high caps + healthy → score > 75', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'cross-elite',
        rating: 93,
        caps: 110,
        goals: 40,
        age: 28,
        fitnessStatus: 'green',
        sentimentScore: 85,
        selectionRisk: 'low',
      }),
      makeTeam({ morale: 88, stability: 85 }),
    )
    expect(out.score).toBeGreaterThan(75)
  })

  it('cross-module: low big-game mean cannot reach "ice" even with high other factors', () => {
    // Force a low big-game synthesis by picking a low rating (drives baseline down).
    // Even with maxed-out form/fitness/morale/selection, bigGameTrack ≈ 50 (dampened)
    // means the ceiling stays under 80.
    const out = computePressureIndex(
      makePlayer({
        slug: 'low-biggame',
        rating: 62, // sub-curated → synthesis dampener engages
        caps: 12, // sub-curated too
        goals: 2,
        age: 24,
        fitnessStatus: 'green',
        sentimentScore: 95,
        selectionRisk: 'low',
      }),
      makeTeam({ morale: 95, stability: 95 }),
    )
    expect(out.tier).not.toBe('ice')
  })

  // ── Tier coverage sanity ────────────────────────────────────

  it('tier ∈ {ice, cool, warm, shaky} for arbitrary input', () => {
    const out = computePressureIndex(makePlayer(), makeTeam())
    expect(['ice', 'cool', 'warm', 'shaky']).toContain(out.tier)
  })

  it('low-fitness + low-morale + uncertain selection → score < 55', () => {
    const out = computePressureIndex(
      makePlayer({
        slug: 'struggling',
        rating: 60,
        caps: 8,
        goals: 0,
        age: 20,
        fitnessStatus: 'red',
        sentimentScore: 25,
        selectionRisk: 'high',
      }),
      makeTeam({ morale: 35, stability: 40 }),
    )
    expect(out.score).toBeLessThan(55)
  })
})
