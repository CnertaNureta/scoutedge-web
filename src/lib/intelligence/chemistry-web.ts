/**
 * Chemistry Web — v2 (curated + synthesized)
 *
 * Pure, deterministic synthesis of pairwise chemistry scores among a team's
 * starting eleven. Outputs a force-graph payload (nodes + edges) that the
 * UI renders as an inline SVG. No runtime simulation — node positions are
 * pre-computed per position line so the layout is stable across renders.
 */
import type { Player, Team } from '@/lib/types'
import { ratingToHundredScale } from './rating-scale'
import chemistryPairsData from '@/data/chemistry-pairs.json'

export type ChemistryLine = 'GK' | 'DEF' | 'MID' | 'FWD'

export type ChemistryEdgeSource = 'curated' | 'synthesized'

export interface ChemistryNode {
  playerId: string
  playerName: string
  number: number
  position: string
  line: ChemistryLine
  x: number // 0..1 normalized
  y: number // 0..1 normalized
}

export interface ChemistryEdge {
  a: string // playerId
  b: string // playerId
  score: number // 0..1
  source: ChemistryEdgeSource
}

export interface ChemistryWebBreakdown {
  nodes: ChemistryNode[] // up to 11
  edges: ChemistryEdge[] // all pairs; component filters by threshold for rendering
  strongestPairs: ChemistryEdge[] // top 3
  signalCount: number
  sourceCount: number
}

interface CuratedPair {
  a: string
  b: string
  score: number
  note?: string
}

interface CuratedTeamEntry {
  source?: string
  pairs?: CuratedPair[]
}

interface CuratedFile {
  [teamSlug: string]: CuratedTeamEntry | { version?: string } | undefined
}

// WHY: Curated overrides for top 12 teams' starting XIs (manual research)
// layered over synthesized base; FBref SCA / xT-on ingest remains pending for the long tail.

// ── Tunables ───────────────────────────────────────────────────────────
const MAX_STARTERS = 11
const STRONGEST_PAIR_COUNT = 3
const SAME_LINE_BONUS = 0.4
const ADJACENT_LINE_BONUS = 0.3
const SAME_CLUB_BONUS = 0.4
const AGE_PROXIMITY_BONUS = 0.2
const AGE_PROXIMITY_YEARS = 3
const RATING_BOOST_WEIGHT = 0.1

// Adjacency map between position lines.
const ADJACENT_LINES: Record<ChemistryLine, ReadonlyArray<ChemistryLine>> = {
  GK: ['DEF'],
  DEF: ['GK', 'MID'],
  MID: ['DEF', 'FWD'],
  FWD: ['MID'],
}

const LINE_ORDER: ReadonlyArray<ChemistryLine> = ['GK', 'DEF', 'MID', 'FWD']

// Horizontal column positions per line (x in 0..1).
const LINE_X: Record<ChemistryLine, number> = {
  GK: 0.08,
  DEF: 0.32,
  MID: 0.6,
  FWD: 0.88,
}

function clamp01(value: number): number {
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

function pickStarters(players: ReadonlyArray<Player>): Player[] {
  const sorted = [...players].sort((a, b) => {
    const ratingDelta = ratingToHundredScale(b.rating) - ratingToHundredScale(a.rating)
    if (ratingDelta !== 0) return ratingDelta
    return a.slug.localeCompare(b.slug)
  })
  return sorted.slice(0, MAX_STARTERS)
}

function layoutNode(player: Player, indexInLine: number, totalInLine: number): ChemistryNode {
  const line = player.position as ChemistryLine
  const x = LINE_X[line] ?? 0.5
  const y = totalInLine === 1 ? 0.5 : 0.12 + (indexInLine * 0.76) / (totalInLine - 1)
  return {
    playerId: player.slug,
    playerName: player.name,
    number: player.number,
    position: player.position,
    line,
    x,
    y,
  }
}

function buildNodes(starters: ReadonlyArray<Player>): ChemistryNode[] {
  const grouped: Record<ChemistryLine, Player[]> = { GK: [], DEF: [], MID: [], FWD: [] }
  for (const player of starters) {
    const line = (player.position as ChemistryLine) in grouped ? (player.position as ChemistryLine) : 'MID'
    grouped[line].push(player)
  }

  const nodes: ChemistryNode[] = []
  for (const line of LINE_ORDER) {
    const group = grouped[line]
    group.sort((a, b) => {
      if (a.number !== b.number) return a.number - b.number
      return a.slug.localeCompare(b.slug)
    })
    group.forEach((player, idx) => {
      nodes.push(layoutNode(player, idx, group.length))
    })
  }
  return nodes
}

function computePairScore(a: Player, b: Player): number {
  let score = 0

  const lineA = a.position as ChemistryLine
  const lineB = b.position as ChemistryLine

  if (lineA === lineB) {
    score += SAME_LINE_BONUS
  } else if (ADJACENT_LINES[lineA]?.includes(lineB)) {
    score += ADJACENT_LINE_BONUS
  }

  if (a.club && b.club && a.club === b.club) {
    score += SAME_CLUB_BONUS
  }

  if (Math.abs(a.age - b.age) <= AGE_PROXIMITY_YEARS) {
    score += AGE_PROXIMITY_BONUS
  }

  const minRating = Math.min(ratingToHundredScale(a.rating), ratingToHundredScale(b.rating))
  score += (RATING_BOOST_WEIGHT * minRating) / 100

  return clamp01(score)
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

function loadCuratedMap(teamSlug: string, validSlugs: ReadonlySet<string>): Map<string, CuratedPair> {
  const result = new Map<string, CuratedPair>()
  const file = chemistryPairsData as CuratedFile
  const entry = file[teamSlug] as CuratedTeamEntry | undefined
  if (!entry || !Array.isArray(entry.pairs)) {
    return result
  }
  for (const pair of entry.pairs) {
    // Defensive: skip if either slug is not in players-data, or score out of range.
    if (!validSlugs.has(pair.a) || !validSlugs.has(pair.b)) continue
    if (typeof pair.score !== 'number' || pair.score < 0 || pair.score > 1) continue
    result.set(pairKey(pair.a, pair.b), pair)
  }
  return result
}

function buildEdges(
  starters: ReadonlyArray<Player>,
  curated: ReadonlyMap<string, CuratedPair>
): ChemistryEdge[] {
  const edges: ChemistryEdge[] = []
  for (let i = 0; i < starters.length; i++) {
    for (let j = i + 1; j < starters.length; j++) {
      const a = starters[i]
      const b = starters[j]
      const key = pairKey(a.slug, b.slug)
      const override = curated.get(key)
      if (override) {
        edges.push({
          a: a.slug,
          b: b.slug,
          score: clamp01(override.score),
          source: 'curated',
        })
      } else {
        edges.push({
          a: a.slug,
          b: b.slug,
          score: computePairScore(a, b),
          source: 'synthesized',
        })
      }
    }
  }
  return edges
}

function pickStrongestPairs(edges: ReadonlyArray<ChemistryEdge>): ChemistryEdge[] {
  // Tie-break: curated first, then lexicographic on (a, b) for determinism.
  return [...edges]
    .sort((p, q) => {
      if (q.score !== p.score) return q.score - p.score
      if (p.source !== q.source) return p.source === 'curated' ? -1 : 1
      const aKey = `${p.a}|${p.b}`
      const bKey = `${q.a}|${q.b}`
      return aKey.localeCompare(bKey)
    })
    .slice(0, STRONGEST_PAIR_COUNT)
}

export function computeChemistryWeb(team: Team, players: ReadonlyArray<Player>): ChemistryWebBreakdown {
  if (!players || players.length === 0) {
    return {
      nodes: [],
      edges: [],
      strongestPairs: [],
      signalCount: 0,
      sourceCount: 0,
    }
  }

  const starters = pickStarters(players)
  const validSlugs = new Set(players.map((p) => p.slug))
  const curated = loadCuratedMap(team.slug, validSlugs)
  const nodes = buildNodes(starters)
  const edges = buildEdges(starters, curated)
  const strongestPairs = pickStrongestPairs(edges)

  return {
    nodes,
    edges,
    strongestPairs,
    signalCount: edges.length,
    sourceCount: starters.length,
  }
}
