import { describe, it, expect } from 'vitest'
import { PLAYER_SOCIAL_DATA, getPlayerSocial } from '@/data/player-social'
import { PLAYERS } from '@/data/players-data'

const MIN_ENTRIES = 30

describe('PLAYER_SOCIAL_DATA', () => {
  it('contains at least the minimum required entries', () => {
    expect(PLAYER_SOCIAL_DATA.length).toBeGreaterThanOrEqual(MIN_ENTRIES)
  })

  it('has non-empty recentPosts for every entry', () => {
    for (const profile of PLAYER_SOCIAL_DATA) {
      expect(
        profile.recentPosts.length,
        `${profile.teamSlug}/${profile.playerSlug} has no recentPosts`,
      ).toBeGreaterThan(0)
    }
  })

  it('keeps every buzzScore within the valid 0..100 range', () => {
    for (const profile of PLAYER_SOCIAL_DATA) {
      expect(profile.buzzScore).toBeGreaterThanOrEqual(0)
      expect(profile.buzzScore).toBeLessThanOrEqual(100)
    }
  })

  it('references player slugs that exist in PLAYERS', () => {
    const validSlugs = new Set(
      PLAYERS.map((p) => `${p.teamSlug}::${p.slug}`),
    )
    for (const profile of PLAYER_SOCIAL_DATA) {
      const key = `${profile.teamSlug}::${profile.playerSlug}`
      expect(
        validSlugs.has(key),
        `Social entry ${key} has no matching player in PLAYERS`,
      ).toBe(true)
    }
  })

  it('exposes every entry via getPlayerSocial lookup', () => {
    for (const profile of PLAYER_SOCIAL_DATA) {
      const found = getPlayerSocial(profile.teamSlug, profile.playerSlug)
      expect(found).toBeDefined()
      expect(found?.playerSlug).toBe(profile.playerSlug)
    }
  })

  it('uses well-formed recentPost entries (date, platform, summary, sentiment)', () => {
    const allowedSentiments = new Set(['positive', 'neutral', 'negative'])
    for (const profile of PLAYER_SOCIAL_DATA) {
      for (const post of profile.recentPosts) {
        expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(post.platform.length).toBeGreaterThan(0)
        expect(post.summary.length).toBeGreaterThan(0)
        expect(allowedSentiments.has(post.sentiment)).toBe(true)
        expect(post.engagement.length).toBeGreaterThan(0)
      }
    }
  })
})
