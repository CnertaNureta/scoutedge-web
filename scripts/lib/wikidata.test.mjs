import { describe, expect, it } from 'vitest'
import {
  buildCommonsImageUrl,
  extractClaimQids,
  extractImageFilename,
  FOOTBALL_OCCUPATION_QIDS,
  HUMAN_QID,
  TEAMSLUG_TO_WIKIDATA_QID,
  validateFootballer,
} from './wikidata.mjs'
import { stripDiacritics } from './thesportsdb.mjs'

function makeClaim(id) {
  return { mainsnak: { datavalue: { value: { id } } } }
}

function makeImageClaim(filename) {
  return { mainsnak: { datavalue: { value: filename } } }
}

function makeEntity({
  human = true,
  occupation = 'Q937857',
  citizenship,
  image = 'Sample.jpg',
} = {}) {
  const claims = {}
  if (human) claims.P31 = [makeClaim(HUMAN_QID)]
  if (occupation) claims.P106 = [makeClaim(occupation)]
  if (citizenship) claims.P27 = [makeClaim(citizenship)]
  if (image) claims.P18 = [makeImageClaim(image)]
  return { claims }
}

describe('stripDiacritics integration', () => {
  it('removes accents that block Wikidata lookups', () => {
    expect(stripDiacritics('Guillermo Ochoa')).toBe('Guillermo Ochoa')
    expect(stripDiacritics('César Montes')).toBe('Cesar Montes')
    expect(stripDiacritics('Luis Malagón')).toBe('Luis Malagon')
    expect(stripDiacritics('Curaçao')).toBe('Curacao')
  })
})

describe('TEAMSLUG_TO_WIKIDATA_QID', () => {
  it('uses England (Q21), not the UK (Q145)', () => {
    expect(TEAMSLUG_TO_WIKIDATA_QID.england).toBe('Q21')
    expect(TEAMSLUG_TO_WIKIDATA_QID.scotland).toBe('Q22')
  })

  it('maps at least 10 representative slugs to plausible Q-ids', () => {
    const sample = [
      ['brazil', 'Q155'],
      ['france', 'Q142'],
      ['germany', 'Q183'],
      ['argentina', 'Q414'],
      ['spain', 'Q29'],
      ['italy', 'Q38'],
      ['portugal', 'Q45'],
      ['usa', 'Q30'],
      ['japan', 'Q17'],
      ['mexico', 'Q96'],
    ]
    for (const [slug, qid] of sample) {
      expect(TEAMSLUG_TO_WIKIDATA_QID[slug]).toBe(qid)
    }
  })

  it('has no intercontinental playoff slot (these have no national citizenship)', () => {
    expect(TEAMSLUG_TO_WIKIDATA_QID['intercontinental-playoff-1']).toBeUndefined()
    expect(TEAMSLUG_TO_WIKIDATA_QID['intercontinental-playoff-2']).toBeUndefined()
  })
})

describe('extractClaimQids / extractImageFilename', () => {
  it('returns an empty set when the property is missing', () => {
    expect(extractClaimQids({ claims: {} }, 'P31').size).toBe(0)
    expect(extractClaimQids(null, 'P31').size).toBe(0)
  })

  it('extracts multi-valued claims', () => {
    const entity = {
      claims: { P106: [makeClaim('Q937857'), makeClaim('Q193424')] },
    }
    const qids = extractClaimQids(entity, 'P106')
    expect(qids.has('Q937857')).toBe(true)
    expect(qids.has('Q193424')).toBe(true)
  })

  it('returns null when P18 is absent', () => {
    expect(extractImageFilename({ claims: {} })).toBeNull()
  })

  it('returns the first P18 filename', () => {
    expect(extractImageFilename(makeEntity({ image: 'Messi 2018.jpg' }))).toBe(
      'Messi 2018.jpg',
    )
  })
})

describe('validateFootballer', () => {
  it('accepts a clean footballer with matching citizenship', () => {
    const entity = makeEntity({ citizenship: 'Q414' }) // Argentina
    const result = validateFootballer(entity, 'Q414')
    expect(result.ok).toBe(true)
    expect(result.imageFilename).toBe('Sample.jpg')
  })

  it('rejects entities missing P31:Q5 (not human)', () => {
    const entity = makeEntity({ human: false, citizenship: 'Q414' })
    expect(validateFootballer(entity, 'Q414')).toEqual({
      ok: false,
      reason: 'not-human',
    })
  })

  it('rejects entities with non-football occupation', () => {
    const entity = makeEntity({ occupation: 'Q82955', citizenship: 'Q414' }) // politician
    expect(validateFootballer(entity, 'Q414')).toEqual({
      ok: false,
      reason: 'not-footballer',
    })
  })

  it('rejects entities whose citizenship does not match the expected country', () => {
    const entity = makeEntity({ citizenship: 'Q155' }) // Brazil
    expect(validateFootballer(entity, 'Q414')).toEqual({
      ok: false,
      reason: 'citizenship-mismatch',
    })
  })

  it('rejects entities with no citizenship claim when one is expected', () => {
    const entity = makeEntity({ citizenship: undefined })
    expect(validateFootballer(entity, 'Q414')).toEqual({
      ok: false,
      reason: 'no-citizenship',
    })
  })

  it('rejects footballers with no P18 image', () => {
    const entity = makeEntity({ citizenship: 'Q414', image: null })
    expect(validateFootballer(entity, 'Q414')).toEqual({
      ok: false,
      reason: 'no-image',
    })
  })

  it("accepts any of the recognized football-occupation Q-ids", () => {
    for (const qid of FOOTBALL_OCCUPATION_QIDS) {
      const entity = makeEntity({ occupation: qid, citizenship: 'Q414' })
      expect(validateFootballer(entity, 'Q414').ok).toBe(true)
    }
  })
})

describe('buildCommonsImageUrl', () => {
  it('encodes spaces as underscores and percent-encodes the rest', () => {
    expect(buildCommonsImageUrl('Lionel Messi 2018.jpg', 600)).toBe(
      'https://commons.wikimedia.org/wiki/Special:FilePath/Lionel_Messi_2018.jpg?width=600',
    )
  })

  it('handles diacritics and parentheses', () => {
    const url = buildCommonsImageUrl('César Azpilicueta (cropped).jpg', 600)
    expect(url).toContain('https://commons.wikimedia.org/wiki/Special:FilePath/')
    expect(url).toContain('width=600')
    expect(url).toContain('C%C3%A9sar_Azpilicueta')
  })

  it('returns null on falsy input', () => {
    expect(buildCommonsImageUrl(null)).toBeNull()
    expect(buildCommonsImageUrl('')).toBeNull()
  })
})
