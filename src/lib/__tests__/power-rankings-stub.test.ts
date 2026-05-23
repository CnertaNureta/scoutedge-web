import { describe, expect, it } from 'vitest'
import {
  computePowerScore,
  rankTeamsByPowerScore,
} from '@/lib/power-rankings-stub'
import type { Team } from '@/lib/types'

/**
 * Minimal `Team` factory — only the fields `computePowerScore` /
 * `rankTeamsByPowerScore` read carry meaningful values; the rest are
 * placeholders to satisfy the type.
 */
function makeTeam(overrides: Partial<Team> & { slug: string }): Team {
  return {
    slug: overrides.slug,
    name: overrides.name ?? overrides.slug,
    flag: '🏳️',
    group: 'A',
    confederation: 'UEFA',
    fifaRanking: overrides.fifaRanking ?? 20,
    coachName: 'Coach',
    chemistry: overrides.chemistry ?? 50,
    familiarity: overrides.familiarity ?? 50,
    stability: overrides.stability ?? 50,
    morale: overrides.morale ?? 50,
    archetypeMatch: '',
    keyInsight: 'Insight.',
    seoArticle: '',
  }
}

describe('rankTeamsByPowerScore', () => {
  it('orders teams by descending computePowerScore', () => {
    const low = makeTeam({ slug: 'low', fifaRanking: 40, chemistry: 30, morale: 30 })
    const high = makeTeam({ slug: 'high', fifaRanking: 1, chemistry: 95, morale: 95 })
    const mid = makeTeam({ slug: 'mid', fifaRanking: 15, chemistry: 60, morale: 60 })

    const ranked = rankTeamsByPowerScore([low, high, mid])

    expect(ranked.map((t) => t.slug)).toEqual(['high', 'mid', 'low'])
    // Confirm the ordering really is monotonic in the canonical score.
    const scores = ranked.map(computePowerScore)
    expect(scores[0]).toBeGreaterThanOrEqual(scores[1])
    expect(scores[1]).toBeGreaterThanOrEqual(scores[2])
  })

  it('ranks the better-FIFA team first when other inputs are equal', () => {
    // With identical chemistry/morale/etc., the team with the stronger FIFA
    // rank both scores higher and wins the FIFA-rank tie-break — it must lead.
    const a = makeTeam({ slug: 'a', fifaRanking: 9 })
    const b = makeTeam({ slug: 'b', fifaRanking: 3 })
    const ranked = rankTeamsByPowerScore([a, b])
    expect(ranked[0].slug).toBe('b')
  })

  it('uses FIFA rank as the tie-break when composite scores are equal', () => {
    // Engineered so both teams round to the same computePowerScore (66): the
    // weaker FIFA rank is compensated by higher chemistry. The lower FIFA
    // ranking number (better rank) must then sort first, deterministically.
    const betterFifa = makeTeam({ slug: 'better-fifa', fifaRanking: 4, chemistry: 50 })
    const worseFifa = makeTeam({ slug: 'worse-fifa', fifaRanking: 10, chemistry: 61 })
    expect(computePowerScore(betterFifa)).toBe(computePowerScore(worseFifa))

    expect(rankTeamsByPowerScore([worseFifa, betterFifa]).map((t) => t.slug)).toEqual([
      'better-fifa',
      'worse-fifa',
    ])
    // Input order must not change the result — tie-break is fully determined.
    expect(rankTeamsByPowerScore([betterFifa, worseFifa]).map((t) => t.slug)).toEqual([
      'better-fifa',
      'worse-fifa',
    ])
  })

  it('places a high-power-score team above a better-FIFA-ranked team', () => {
    // The consistency bug: a team outside the FIFA top tier can still be #1
    // by composite score. All three surfaces must honor this.
    const fifaTopButWeak = makeTeam({
      slug: 'fifa-top',
      fifaRanking: 2,
      chemistry: 20,
      morale: 20,
      stability: 20,
      familiarity: 20,
    })
    const fifaLowerButStrong = makeTeam({
      slug: 'composite-top',
      fifaRanking: 14,
      chemistry: 99,
      morale: 99,
      stability: 99,
      familiarity: 99,
    })

    const ranked = rankTeamsByPowerScore([fifaTopButWeak, fifaLowerButStrong])
    expect(ranked[0].slug).toBe('composite-top')
  })

  it('does not mutate the input array', () => {
    const teams = [
      makeTeam({ slug: 'x', fifaRanking: 30 }),
      makeTeam({ slug: 'y', fifaRanking: 1, chemistry: 90 }),
    ]
    const snapshot = teams.map((t) => t.slug)
    rankTeamsByPowerScore(teams)
    expect(teams.map((t) => t.slug)).toEqual(snapshot)
  })

  it('is a pure function — repeated calls yield identical ordering', () => {
    const teams = [
      makeTeam({ slug: 'p', fifaRanking: 12, chemistry: 70 }),
      makeTeam({ slug: 'q', fifaRanking: 4, chemistry: 80 }),
      makeTeam({ slug: 'r', fifaRanking: 25, chemistry: 55 }),
    ]
    const first = rankTeamsByPowerScore(teams).map((t) => t.slug)
    const second = rankTeamsByPowerScore(teams).map((t) => t.slug)
    expect(first).toEqual(second)
  })
})
