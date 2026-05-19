import { describe, expect, it } from 'vitest'

import {
  daysUntil,
  resolveBriefingDate,
  resolveKickoffDate,
  validateFrontmatter,
  ymdToHuman,
} from './generate-daily-briefing.mjs'

const validMdx = `---
title: "World Cup 2026 Daily Briefing: Test — May 19"
description: "KickOracle daily briefing test description."
keywords:
  - "World Cup 2026 news May 19"
date: "2026-05-19"
lastUpdated: "2026-05-19"
author: "KickOracle AI"
slug: "world-cup-2026-briefing-2026-05-19"
category: "Daily Briefing"
contentType: "daily_briefing"
relatedTeamIds: ["brazil", "south-korea"]
---

# World Cup 2026 Daily Briefing — May 19, 2026
`

describe('generate-daily-briefing helpers', () => {
  it('falls back to today when BRIEFING_DATE is blank', () => {
    const now = new Date('2026-05-19T13:00:00Z')

    expect(resolveBriefingDate('', now)).toBe('2026-05-19')
    expect(resolveBriefingDate('   ', now)).toBe('2026-05-19')
  })

  it('accepts trimmed YYYY-MM-DD overrides', () => {
    expect(resolveBriefingDate(' 2026-05-20 ')).toBe('2026-05-20')
  })

  it('rejects malformed or impossible briefing dates', () => {
    expect(() => resolveBriefingDate('2026-5-19')).toThrow(/Invalid BRIEFING_DATE/)
    expect(() => resolveBriefingDate('2026-02-30')).toThrow(/Invalid BRIEFING_DATE/)
  })

  it('normalizes kickoff dates and computes the countdown', () => {
    const kickoff = resolveKickoffDate('2026-06-11')

    expect(kickoff.toISOString()).toBe('2026-06-11T00:00:00.000Z')
    expect(daysUntil('2026-05-19', kickoff)).toBe(23)
    expect(ymdToHuman('2026-05-19')).toBe('May 19, 2026')
  })

  it('validates the generated frontmatter fields that must match the target date', () => {
    expect(validateFrontmatter(validMdx, '2026-05-19')).toBeNull()

    expect(
      validateFrontmatter(
        validMdx.replace('slug: "world-cup-2026-briefing-2026-05-19"', 'slug: "world-cup-2026-briefing-"'),
        '2026-05-19',
      ),
    ).toBe('slug does not match target date')
  })

  it('requires daily_briefing contentType in generated frontmatter', () => {
    expect(
      validateFrontmatter(validMdx.replace('contentType: "daily_briefing"', 'contentType: "article"'), '2026-05-19'),
    ).toBe('contentType must be daily_briefing')
  })
})
