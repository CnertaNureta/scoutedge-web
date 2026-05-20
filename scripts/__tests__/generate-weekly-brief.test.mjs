import { describe, expect, it } from 'vitest'
import {
  buildUserPrompt,
  parseBulletsJson,
  computeManualBullets,
  getIsoWeekLabel,
  TARGET_TEAMS,
} from '../generate-weekly-brief.mjs'

const sampleTeam = {
  slug: 'brazil',
  name: 'Brazil',
  group: 'C',
  fifaRanking: 5,
  coachName: 'Dorival Junior',
  morale: 80,
  stability: 72,
  chemistry: 84,
  archetypeMatch: 'Brazil 2002 — stacked with individual brilliance',
  keyInsight: 'Front three carries the side; midfield rotation is the swing.',
}

const sampleTopScorer = {
  slug: 'vinicius',
  name: 'Vinicius Jr',
  position: 'FWD',
  goals: 18,
  rating: 91,
}

const sampleSignalPlayer = {
  slug: 'casemiro',
  name: 'Casemiro',
  position: 'MID',
  goals: 4,
  rating: 84,
}

describe('buildUserPrompt', () => {
  it('packs all structured team fields into the prompt', () => {
    const prompt = buildUserPrompt(sampleTeam, sampleTopScorer, sampleSignalPlayer, null)
    expect(prompt).toContain('Brazil')
    expect(prompt).toContain('#5')
    expect(prompt).toContain('Group C')
    expect(prompt).toContain('Dorival Junior')
    expect(prompt).toContain('Brazil 2002')
    expect(prompt).toContain('80/100')
    expect(prompt).toContain('Vinicius Jr')
    expect(prompt).toContain('Casemiro')
    expect(prompt).toContain('Front three carries the side')
  })

  it('includes market edge when provided', () => {
    const prompt = buildUserPrompt(sampleTeam, sampleTopScorer, sampleSignalPlayer, {
      edgePct: 0.045,
      bookSource: 'Pinnacle',
    })
    expect(prompt).toContain('4.5%')
    expect(prompt).toContain('Pinnacle')
  })

  it('flags missing market edge gracefully', () => {
    const prompt = buildUserPrompt(sampleTeam, null, null, null)
    expect(prompt).toContain('Market edge: not available this week')
    expect(prompt).toContain('no clear leader')
  })

  it('demands strict JSON and exact bullet count', () => {
    const prompt = buildUserPrompt(sampleTeam, sampleTopScorer, sampleSignalPlayer, null)
    expect(prompt).toMatch(/exactly 4 bullets/i)
    expect(prompt).toMatch(/strict JSON/i)
  })
})

describe('parseBulletsJson', () => {
  it('parses well-formed JSON', () => {
    const raw = '{"bullets": ["one", "two", "three", "four"]}'
    expect(parseBulletsJson(raw)).toEqual(['one', 'two', 'three', 'four'])
  })

  it('tolerates surrounding whitespace and newlines', () => {
    const raw = '\n\n  {"bullets": ["one", "two", "three", "four"]}\n  '
    expect(parseBulletsJson(raw)).toEqual(['one', 'two', 'three', 'four'])
  })

  it('strips markdown code fences', () => {
    const raw = '```json\n{"bullets": ["one", "two", "three", "four"]}\n```'
    expect(parseBulletsJson(raw)).toEqual(['one', 'two', 'three', 'four'])
  })

  it('tolerates trailing commas', () => {
    const raw = '{"bullets": ["one", "two", "three", "four",]}'
    expect(parseBulletsJson(raw)).toEqual(['one', 'two', 'three', 'four'])
  })

  it('caps to 4 bullets when more are returned', () => {
    const raw = '{"bullets": ["one", "two", "three", "four", "five"]}'
    expect(parseBulletsJson(raw)).toHaveLength(4)
  })

  it('drops empty strings', () => {
    const raw = '{"bullets": ["one", "", "  ", "two", "three"]}'
    expect(parseBulletsJson(raw)).toEqual(['one', 'two', 'three'])
  })

  it('throws when the bullets key is missing', () => {
    expect(() => parseBulletsJson('{"foo": "bar"}')).toThrow(/bullets/)
  })

  it('throws on non-JSON output', () => {
    expect(() => parseBulletsJson('not json at all')).toThrow(/JSON parse/)
  })

  it('throws when all bullets are empty', () => {
    expect(() => parseBulletsJson('{"bullets": ["", "  "]}')).toThrow(/zero usable/)
  })

  it('truncates overly long bullets', () => {
    const long = 'x'.repeat(300)
    const result = parseBulletsJson(JSON.stringify({ bullets: [long] }))
    expect(result[0].length).toBeLessThanOrEqual(200)
    expect(result[0]).toMatch(/…$/)
  })
})

describe('computeManualBullets', () => {
  it('produces 4 non-empty fallback bullets', () => {
    const bullets = computeManualBullets(sampleTeam, [sampleTopScorer, sampleSignalPlayer])
    expect(bullets).toHaveLength(4)
    for (const b of bullets) {
      expect(b.length).toBeGreaterThan(0)
    }
  })

  it('mentions team name in at least one bullet', () => {
    const bullets = computeManualBullets(sampleTeam, [sampleTopScorer, sampleSignalPlayer])
    expect(bullets.some((b) => b.includes('Brazil'))).toBe(true)
  })

  it('survives an empty player list', () => {
    const bullets = computeManualBullets(sampleTeam, [])
    expect(bullets).toHaveLength(4)
    for (const b of bullets) expect(b.length).toBeGreaterThan(0)
  })
})

describe('TARGET_TEAMS', () => {
  it('targets the top 12 hand-picked teams', () => {
    expect(TARGET_TEAMS).toHaveLength(12)
    expect(TARGET_TEAMS).toContain('brazil')
    expect(TARGET_TEAMS).toContain('france')
    expect(TARGET_TEAMS).toContain('usa')
  })

  it('has no duplicates', () => {
    expect(new Set(TARGET_TEAMS).size).toBe(TARGET_TEAMS.length)
  })
})

describe('getIsoWeekLabel', () => {
  it('uses the actual UTC ISO week for scheduled runs', () => {
    expect(getIsoWeekLabel(new Date('2026-05-19T13:00:00Z'))).toBe('2026-W21')
  })

  it('handles ISO week-year boundaries', () => {
    expect(getIsoWeekLabel(new Date('2024-12-30T00:00:00Z'))).toBe('2025-W01')
    expect(getIsoWeekLabel(new Date('2027-01-01T00:00:00Z'))).toBe('2026-W53')
  })
})
