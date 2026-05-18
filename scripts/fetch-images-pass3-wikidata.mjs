/**
 * Third pass: Wikidata / Wikimedia Commons backfill for players still missing
 * a photo after the TheSportsDB passes (1 + 2).
 *
 * Strategy (high precision, moderate recall):
 *   1. wbsearchentities → up to 5 candidate Q-ids for the player's name
 *   2. wbgetentities    → claims for those candidates (one request, batched)
 *   3. Filter: P31:Q5 + football-occupation + P27 matches teamSlug + P18 present
 *   4. Build a Commons URL via Special:FilePath
 *   5. Store back into scripts/player-images.json with source: "wikidata"
 *
 * Rate limit: ~600 ms between request bursts (wbsearchentities + wbgetentities).
 * Resumable: scripts that already have imageUrl set are never overwritten.
 */

import { readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import { getDirname, sleep, stripDiacritics } from './lib/thesportsdb.mjs'
import {
  WIKIDATA_API,
  TEAMSLUG_TO_WIKIDATA_QID,
  buildCommonsImageUrl,
  validateFootballer,
} from './lib/wikidata.mjs'

const __dirname = getDirname(import.meta.url)
const OUTPUT_FILE = join(__dirname, 'player-images.json')

const REQUEST_DELAY_MS = 650
const SEARCH_LIMIT = 5
const FLUSH_EVERY = 50
const COMMONS_WIDTH = 600
const USER_AGENT =
  'ScoutEdge-PhotoBackfill/1.0 (https://github.com/CnertaNureta/scoutedge-web; data@scoutedge.app)'

const SKIP_REASONS = {
  noTeamMap: 0,
  searchFail: 0,
  noCandidates: 0,
  notHuman: 0,
  notFootballer: 0,
  noCitizenship: 0,
  citizenshipMismatch: 0,
  noImage: 0,
  network: 0,
}

/**
 * Fetch JSON with a polite User-Agent. Returns null on any failure so the
 * caller can short-circuit and skip that player rather than abort the run.
 */
async function fetchJson(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

async function searchEntities(query) {
  const params = new URLSearchParams({
    action: 'wbsearchentities',
    search: query,
    language: 'en',
    format: 'json',
    type: 'item',
    limit: String(SEARCH_LIMIT),
    origin: '*',
  })
  const data = await fetchJson(`${WIKIDATA_API}?${params.toString()}`)
  if (!data || !Array.isArray(data.search)) return []
  return data.search.map((item) => item.id).filter(Boolean)
}

async function getEntities(qids) {
  if (qids.length === 0) return {}
  const params = new URLSearchParams({
    action: 'wbgetentities',
    ids: qids.join('|'),
    props: 'claims',
    format: 'json',
    origin: '*',
  })
  const data = await fetchJson(`${WIKIDATA_API}?${params.toString()}`)
  return data?.entities ?? {}
}

/**
 * Try a list of name candidates (full name, then stripped, then first+last)
 * against Wikidata. Returns the first validated match or a structured skip.
 */
async function resolvePlayer(nameCandidates, expectedCountryQid) {
  for (const query of nameCandidates) {
    const qids = await searchEntities(query)
    await sleep(REQUEST_DELAY_MS)
    if (qids.length === 0) {
      SKIP_REASONS.noCandidates++
      continue
    }
    const entities = await getEntities(qids)
    await sleep(REQUEST_DELAY_MS)
    for (const qid of qids) {
      const entity = entities[qid]
      const validation = validateFootballer(entity, expectedCountryQid)
      if (validation.ok) {
        return { qid, imageFilename: validation.imageFilename }
      }
      switch (validation.reason) {
        case 'not-human':
          SKIP_REASONS.notHuman++
          break
        case 'not-footballer':
          SKIP_REASONS.notFootballer++
          break
        case 'no-citizenship':
          SKIP_REASONS.noCitizenship++
          break
        case 'citizenship-mismatch':
          SKIP_REASONS.citizenshipMismatch++
          break
        case 'no-image':
          SKIP_REASONS.noImage++
          break
        default:
          break
      }
    }
  }
  return null
}

/**
 * Generate ordered name variants to try. Full → diacritic-stripped → first+last.
 * Deduplicated, in order, so the strongest signal is tried first.
 */
function buildNameCandidates(name) {
  const variants = []
  const seen = new Set()
  const push = (v) => {
    if (v && !seen.has(v)) {
      seen.add(v)
      variants.push(v)
    }
  }
  push(name)
  const stripped = stripDiacritics(name)
  push(stripped)
  const parts = stripped.split(/\s+/).filter(Boolean)
  if (parts.length >= 3) {
    push(`${parts[0]} ${parts[parts.length - 1]}`)
  }
  return variants
}

function flushOutput(imageMap) {
  writeFileSync(OUTPUT_FILE, JSON.stringify(imageMap, null, 2))
}

async function main() {
  const imageMap = JSON.parse(readFileSync(OUTPUT_FILE, 'utf-8'))
  const candidates = Object.entries(imageMap).filter(([, v]) => !v.imageUrl)
  const beforeWithImages = Object.values(imageMap).filter((v) => v.imageUrl).length
  console.log(
    `Pass 3 start. ${candidates.length} players to try via Wikidata. Currently ${beforeWithImages}/${Object.keys(imageMap).length} have images.`,
  )

  let matched = 0
  let processed = 0
  const matchedSamples = []
  const startedAt = Date.now()

  for (const [key] of candidates) {
    const [teamSlug, ...nameParts] = key.split('/')
    const name = nameParts.join('/')
    const expectedCountryQid = TEAMSLUG_TO_WIKIDATA_QID[teamSlug]

    if (!expectedCountryQid) {
      SKIP_REASONS.noTeamMap++
      processed++
      continue
    }

    const nameCandidates = buildNameCandidates(name)
    const result = await resolvePlayer(nameCandidates, expectedCountryQid)
    processed++

    if (result) {
      const imageUrl = buildCommonsImageUrl(result.imageFilename, COMMONS_WIDTH)
      if (imageUrl) {
        imageMap[key] = {
          imageUrl,
          cutoutUrl: imageUrl,
          source: 'wikidata',
          wikidataQid: result.qid,
        }
        matched++
        if (matchedSamples.length < 8) {
          matchedSamples.push({ key, qid: result.qid, file: result.imageFilename })
        }
      }
    }

    if (processed % FLUSH_EVERY === 0) {
      flushOutput(imageMap)
      const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1)
      console.log(
        `[${processed}/${candidates.length}] matched=${matched} elapsed=${elapsed}s skips=${JSON.stringify(SKIP_REASONS)}`,
      )
    }
  }

  flushOutput(imageMap)
  const afterWithImages = Object.values(imageMap).filter((v) => v.imageUrl).length
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1)
  console.log(
    `\nPass 3 done in ${elapsed}s. Matched ${matched} new players. Total with images: ${afterWithImages}/${Object.keys(imageMap).length}`,
  )
  console.log('Skip reasons:', SKIP_REASONS)
  if (matchedSamples.length) {
    console.log('Sample matches:')
    for (const sample of matchedSamples) console.log(' •', sample)
  }
}

main().catch((err) => {
  console.error('Fatal:', err)
  process.exit(1)
})
