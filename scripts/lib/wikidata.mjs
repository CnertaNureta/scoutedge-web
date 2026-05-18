/**
 * Shared utilities for Wikidata / Wikimedia Commons player photo backfill.
 *
 * Wikidata entity model recap:
 *  - P31  instance of           — must include Q5 (human)
 *  - P106 occupation            — must include one of the football-player Q-ids
 *  - P27  country of citizenship — soft-match against the player's teamSlug
 *  - P54  member of sports team — optional club cross-check
 *  - P18  image                 — Commons filename (no leading "File:")
 *
 * Commons direct URL pattern:
 *   https://commons.wikimedia.org/wiki/Special:FilePath/{encoded-filename}?width=600
 */

export const WIKIDATA_API = 'https://www.wikidata.org/w/api.php'
export const COMMONS_FILEPATH = 'https://commons.wikimedia.org/wiki/Special:FilePath/'

// Occupations that indicate the entity is a footballer.
// Q937857 = association football player (primary)
// Q628099 = footballer (legacy/disambig — kept for tolerance)
// Q193424 = footballer (some entries still use this)
// Q11774891 = women's footballer
export const FOOTBALL_OCCUPATION_QIDS = new Set([
  'Q937857',
  'Q628099',
  'Q193424',
  'Q11774891',
])

export const HUMAN_QID = 'Q5'

// Map team slug → Wikidata country Q-id.
// England → Q21 (England country, NOT Q145 which is the UK)
// Scotland → Q22, etc.
// Slugs without a clean country mapping (intercontinental playoffs) are intentionally absent.
export const TEAMSLUG_TO_WIKIDATA_QID = Object.freeze({
  algeria: 'Q262',
  argentina: 'Q414',
  australia: 'Q408',
  austria: 'Q40',
  belgium: 'Q31',
  brazil: 'Q155',
  'cabo-verde': 'Q1011',
  cameroon: 'Q1009',
  canada: 'Q16',
  colombia: 'Q739',
  croatia: 'Q224',
  curacao: 'Q25279',
  denmark: 'Q35',
  ecuador: 'Q736',
  egypt: 'Q79',
  england: 'Q21',
  france: 'Q142',
  germany: 'Q183',
  ghana: 'Q117',
  haiti: 'Q790',
  iran: 'Q794',
  italy: 'Q38',
  'ivory-coast': 'Q1008',
  japan: 'Q17',
  jordan: 'Q810',
  mexico: 'Q96',
  morocco: 'Q1028',
  netherlands: 'Q55',
  norway: 'Q20',
  panama: 'Q804',
  paraguay: 'Q733',
  portugal: 'Q45',
  qatar: 'Q846',
  'saudi-arabia': 'Q851',
  scotland: 'Q22',
  senegal: 'Q1041',
  serbia: 'Q403',
  'south-africa': 'Q258',
  'south-korea': 'Q884',
  spain: 'Q29',
  switzerland: 'Q39',
  tunisia: 'Q948',
  turkey: 'Q43',
  ukraine: 'Q212',
  usa: 'Q30',
  uzbekistan: 'Q265',
})

/**
 * Build a Wikimedia Commons direct image URL from a P18 filename.
 *
 * The filename comes back from Wikidata as e.g. "Lionel Messi 2018.jpg"
 * (spaces, no "File:" prefix). Special:FilePath handles redirects and
 * size negotiation for us.
 */
export function buildCommonsImageUrl(filename, width = 600) {
  if (!filename || typeof filename !== 'string') return null
  // Wikidata returns the raw filename. Commons normalizes spaces → underscores,
  // but Special:FilePath accepts either. encodeURIComponent handles the rest.
  const encoded = encodeURIComponent(filename.replace(/ /g, '_'))
  return `${COMMONS_FILEPATH}${encoded}?width=${width}`
}

/**
 * Extract the set of Q-ids referenced by a property's claims on an entity.
 * Returns an empty Set if the property is missing or malformed.
 */
export function extractClaimQids(entity, property) {
  const result = new Set()
  const claims = entity?.claims?.[property]
  if (!Array.isArray(claims)) return result
  for (const claim of claims) {
    const id = claim?.mainsnak?.datavalue?.value?.id
    if (typeof id === 'string') result.add(id)
  }
  return result
}

/**
 * Extract the first P18 image filename from an entity, if any.
 */
export function extractImageFilename(entity) {
  const claims = entity?.claims?.P18
  if (!Array.isArray(claims) || claims.length === 0) return null
  const filename = claims[0]?.mainsnak?.datavalue?.value
  return typeof filename === 'string' ? filename : null
}

/**
 * Validate that a Wikidata entity is a footballer matching the expected country.
 *
 * Returns { ok: true, imageFilename } when the entity passes every gate, or
 * { ok: false, reason } describing the first failure. The caller uses `reason`
 * for diagnostics; we conservatively skip writing data on any failure.
 */
export function validateFootballer(entity, expectedCountryQid) {
  if (!entity || typeof entity !== 'object') {
    return { ok: false, reason: 'no-entity' }
  }

  const instanceOf = extractClaimQids(entity, 'P31')
  if (!instanceOf.has(HUMAN_QID)) {
    return { ok: false, reason: 'not-human' }
  }

  const occupations = extractClaimQids(entity, 'P106')
  const isFootballer = [...occupations].some((qid) => FOOTBALL_OCCUPATION_QIDS.has(qid))
  if (!isFootballer) {
    return { ok: false, reason: 'not-footballer' }
  }

  if (expectedCountryQid) {
    const citizenships = extractClaimQids(entity, 'P27')
    if (citizenships.size === 0) {
      return { ok: false, reason: 'no-citizenship' }
    }
    if (!citizenships.has(expectedCountryQid)) {
      return { ok: false, reason: 'citizenship-mismatch' }
    }
  }

  const imageFilename = extractImageFilename(entity)
  if (!imageFilename) {
    return { ok: false, reason: 'no-image' }
  }

  return { ok: true, imageFilename }
}
