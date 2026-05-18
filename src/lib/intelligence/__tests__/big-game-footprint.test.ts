import { describe, expect, it } from 'vitest'
import {
  computeBigGameFootprint,
  getCuratedBigGameData,
} from '../big-game-footprint'
import type { Player } from '@/lib/types'
import { PLAYERS } from '@/data/players-data'

const VALID_STAGES = new Set([
  'final',
  'semi',
  'quarter',
  'r16',
  'groupDecider',
  'friendly',
])

function makePlayer(overrides: Partial<Player> = {}): Player {
  return {
    slug: 'test-player',
    name: 'Test Player',
    teamSlug: 'test-team',
    position: 'MID',
    number: 8,
    age: 28,
    club: 'Test FC',
    caps: 80,
    goals: 12,
    assists: 20,
    rating: 82,
    fitnessStatus: 'green',
    fitnessNote: 'Sharp.',
    sentimentScore: 70,
    sentimentLabel: 'positive',
    seoArticle: '',
    ...overrides,
  }
}

describe('computeBigGameFootprint — shape & bounds', () => {
  it('generates between 8 and 12 appearances', () => {
    const { appearances } = computeBigGameFootprint(makePlayer())
    expect(appearances.length).toBeGreaterThanOrEqual(8)
    expect(appearances.length).toBeLessThanOrEqual(12)
  })

  it('all performance ratings are in [0, 10]', () => {
    const { appearances } = computeBigGameFootprint(makePlayer())
    for (const appearance of appearances) {
      expect(appearance.performanceRating).toBeGreaterThanOrEqual(0)
      expect(appearance.performanceRating).toBeLessThanOrEqual(10)
    }
  })

  it('signalCount matches appearances length', () => {
    const breakdown = computeBigGameFootprint(makePlayer())
    expect(breakdown.signalCount).toBe(breakdown.appearances.length)
  })
})

describe('computeBigGameFootprint — determinism', () => {
  it('same player slug produces identical appearances', () => {
    const a = computeBigGameFootprint(makePlayer({ slug: 'modric' }))
    const b = computeBigGameFootprint(makePlayer({ slug: 'modric' }))
    expect(a.appearances).toEqual(b.appearances)
    expect(a.meanRating).toBe(b.meanRating)
  })

  it('different player slugs produce different distributions', () => {
    const a = computeBigGameFootprint(makePlayer({ slug: 'player-alpha' }))
    const b = computeBigGameFootprint(makePlayer({ slug: 'player-beta' }))
    // At least one rating differs.
    const differs = a.appearances.some(
      (ap, idx) => ap.performanceRating !== b.appearances[idx]?.performanceRating,
    )
    expect(differs).toBe(true)
  })
})

describe('computeBigGameFootprint — aggregates', () => {
  it('meanRating matches calculated mean within ±0.05', () => {
    const { appearances, meanRating } = computeBigGameFootprint(makePlayer())
    const expected =
      appearances.reduce((sum, a) => sum + a.performanceRating, 0) /
      appearances.length
    expect(Math.abs(meanRating - expected)).toBeLessThanOrEqual(0.05)
  })

  it('bestPerformance has the highest rating in the appearances', () => {
    const { appearances, bestPerformance } = computeBigGameFootprint(makePlayer())
    expect(bestPerformance).not.toBeNull()
    if (!bestPerformance) return
    const maxRating = Math.max(...appearances.map((a) => a.performanceRating))
    expect(bestPerformance.performanceRating).toBe(maxRating)
  })
})

describe('computeBigGameFootprint — verdict thresholds', () => {
  it('returns "rises" for an elite player whose mean climbs above 7.5', () => {
    // Search the elite-rated player slug-space until we get a "rises" verdict.
    // With rating 99 the baseline is ~8.5 + elite boost ~0.6 → very likely rises.
    const elite = computeBigGameFootprint(
      makePlayer({ slug: 'elite-rises', rating: 99 }),
    )
    expect(elite.meanRating).toBeGreaterThanOrEqual(7.5)
    expect(elite.bigGameVerdict).toBe('rises')
  })

  it('returns "fades" when the mean falls below 5.5', () => {
    // A low-rated player (rating 55) trends below threshold.
    const low = computeBigGameFootprint(
      makePlayer({ slug: 'fader-x', rating: 55 }),
    )
    expect(low.meanRating).toBeLessThan(5.5)
    expect(low.bigGameVerdict).toBe('fades')
  })

  it('verdict mapping: rises ≥ 7.5, fades < 5.5, otherwise steady', () => {
    // Probe enough slugs to land in the steady band.
    let steadyFound = false
    for (let i = 0; i < 20; i += 1) {
      const breakdown = computeBigGameFootprint(
        makePlayer({ slug: `steady-${i}`, rating: 75 }),
      )
      if (
        breakdown.meanRating >= 5.5 &&
        breakdown.meanRating < 7.5
      ) {
        expect(breakdown.bigGameVerdict).toBe('steady')
        steadyFound = true
        break
      }
    }
    expect(steadyFound).toBe(true)
  })
})

describe('computeBigGameFootprint — stage distribution', () => {
  it('includes at least 2 distinct stages', () => {
    const { appearances } = computeBigGameFootprint(makePlayer())
    const uniqueStages = new Set(appearances.map((a) => a.stage))
    expect(uniqueStages.size).toBeGreaterThanOrEqual(2)
  })
})

describe('computeBigGameFootprint — rating-driven bias', () => {
  it('rating 90 trends to a higher meanRating than rating 70 (sampled across slugs)', () => {
    let highTotal = 0
    let lowTotal = 0
    const samples = 8
    for (let i = 0; i < samples; i += 1) {
      const high = computeBigGameFootprint(
        makePlayer({ slug: `high-${i}`, rating: 90 }),
      )
      const low = computeBigGameFootprint(
        makePlayer({ slug: `low-${i}`, rating: 70 }),
      )
      highTotal += high.meanRating
      lowTotal += low.meanRating
    }
    expect(highTotal / samples).toBeGreaterThan(lowTotal / samples)
  })

  it('treats equivalent 0-10 and 0-100 player ratings the same', () => {
    const tenScale = computeBigGameFootprint(
      makePlayer({ slug: 'same-scale-player', rating: 8.8 }),
    )
    const hundredScale = computeBigGameFootprint(
      makePlayer({ slug: 'same-scale-player', rating: 88 }),
    )

    expect(tenScale.meanRating).toBe(hundredScale.meanRating)
    expect(tenScale.appearances).toEqual(hundredScale.appearances)
  })
})

describe('computeBigGameFootprint — curated dataset', () => {
  const curated = getCuratedBigGameData()

  it('exposes at least 20 curated player entries', () => {
    expect(Object.keys(curated).length).toBeGreaterThanOrEqual(20)
  })

  it('uses curated appearances for a curated slug (kylian-mbappe)', () => {
    // Build a player whose slug matches the curated entry — synthesis would
    // otherwise generate APPEARANCE_MIN..APPEARANCE_MAX (8..12) entries.
    const breakdown = computeBigGameFootprint(
      makePlayer({ slug: 'kylian-mbappe', rating: 92, position: 'FWD' }),
    )
    const expected = curated['kylian-mbappe']
    expect(breakdown.appearances).toEqual(expected.appearances)
    expect(breakdown.signalCount).toBe(expected.appearances.length)
    // Manual curation source = single source.
    expect(breakdown.sourceCount).toBe(1)
  })

  it('curated meanRating equals arithmetic mean of rating fields (±0.05)', () => {
    const breakdown = computeBigGameFootprint(
      makePlayer({ slug: 'lionel-messi', rating: 90, position: 'FWD' }),
    )
    const entry = curated['lionel-messi']
    const expectedMean =
      entry.appearances.reduce((sum, a) => sum + a.performanceRating, 0) /
      entry.appearances.length
    expect(Math.abs(breakdown.meanRating - expectedMean)).toBeLessThanOrEqual(0.05)
  })

  it('curated bigGameVerdict thresholds match real mean of curated data', () => {
    for (const [slug, entry] of Object.entries(curated)) {
      const breakdown = computeBigGameFootprint(
        makePlayer({ slug, rating: 80, position: 'MID' }),
      )
      const expectedMean =
        entry.appearances.reduce((sum, a) => sum + a.performanceRating, 0) /
        entry.appearances.length
      if (expectedMean >= 7.5) {
        expect(breakdown.bigGameVerdict).toBe('rises')
      } else if (expectedMean < 5.5) {
        expect(breakdown.bigGameVerdict).toBe('fades')
      } else {
        expect(breakdown.bigGameVerdict).toBe('steady')
      }
    }
  })

  it('non-curated slug falls back to deterministic synthesis (8..12 appearances)', () => {
    const breakdown = computeBigGameFootprint(
      makePlayer({ slug: 'synthetic-non-curated-player-xyz', rating: 78 }),
    )
    expect(breakdown.appearances.length).toBeGreaterThanOrEqual(8)
    expect(breakdown.appearances.length).toBeLessThanOrEqual(12)
    // Synthesis matchIds embed the player slug as a prefix; curated do not.
    expect(breakdown.appearances[0].matchId.startsWith('synthetic-non-curated-player-xyz-')).toBe(true)
  })

  it('non-curated synthesis path is unchanged (deterministic across calls)', () => {
    const a = computeBigGameFootprint(makePlayer({ slug: 'non-curated-alpha' }))
    const b = computeBigGameFootprint(makePlayer({ slug: 'non-curated-alpha' }))
    expect(a).toEqual(b)
  })
})

describe('big-game-footprint.json — schema guard', () => {
  const curated = getCuratedBigGameData()
  const playerSlugs = new Set(PLAYERS.map((p) => p.slug))

  it('every entry has required top-level fields', () => {
    for (const [slug, entry] of Object.entries(curated)) {
      expect(entry.source, `${slug}: source`).toBeTruthy()
      expect(Array.isArray(entry.appearances), `${slug}: appearances array`).toBe(true)
      expect(entry.appearances.length, `${slug}: ≥1 appearance`).toBeGreaterThan(0)
    }
  })

  it('every appearance has all required fields with valid types', () => {
    for (const [slug, entry] of Object.entries(curated)) {
      for (const appearance of entry.appearances) {
        const ctx = `${slug}:${appearance.matchId}`
        expect(typeof appearance.matchId, `${ctx}: matchId`).toBe('string')
        expect(typeof appearance.ageAtMatch, `${ctx}: ageAtMatch`).toBe('number')
        expect(typeof appearance.opponentSlug, `${ctx}: opponentSlug`).toBe('string')
        expect(typeof appearance.opponentName, `${ctx}: opponentName`).toBe('string')
        expect(VALID_STAGES.has(appearance.stage), `${ctx}: stage=${appearance.stage}`).toBe(true)
        expect(typeof appearance.performanceRating, `${ctx}: performanceRating`).toBe('number')
        expect(appearance.performanceRating, `${ctx}: rating in [0,10]`).toBeGreaterThanOrEqual(0)
        expect(appearance.performanceRating, `${ctx}: rating in [0,10]`).toBeLessThanOrEqual(10)
        expect(typeof appearance.goals, `${ctx}: goals`).toBe('number')
        expect(typeof appearance.assists, `${ctx}: assists`).toBe('number')
      }
    }
  })

  it('every curated player slug exists in players-data.ts', () => {
    const missing = Object.keys(curated).filter((slug) => !playerSlugs.has(slug))
    expect(missing, `missing slugs: ${missing.join(', ')}`).toEqual([])
  })
})
