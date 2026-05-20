#!/usr/bin/env node

/**
 * Generate weekly Press Box Brief bullets via the Anthropic API and upsert
 * them into Supabase `team_weekly_brief`.
 *
 * Voice: "Kick Oracle Desk" — dossier style, contrarian-aware, no breathless
 * hype. Each bullet stands alone, ≤140 chars, second-person team voice.
 *
 * Behaviour:
 *   - Reads team metadata from src/data/teams-meta.ts and players from
 *     src/data/players-data.ts (the same sources the site uses).
 *   - For each team in TARGET_TEAMS, calls Claude Haiku once (with one retry
 *     on parse failure), wrapped in a per-team try/catch.
 *   - On any failure (LLM error, parse error, no API key), falls back to the
 *     deterministic stub via computePressBoxBriefForGenerator and tags the
 *     row `model: "manual"`.
 *   - Upserts to Supabase keyed on (team_slug, iso_week). When Supabase env
 *     vars are missing, writes a JSON dump to reports/ instead.
 *
 * Cost ballpark (Haiku 4.5, 12 teams, ~600 max_tokens, ~400 input tokens):
 *   12 × (400 × $0.25/MTok + 600 × $1.25/MTok) ≈ $0.010 per full run.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=sk-ant-... NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     node scripts/generate-weekly-brief.mjs
 */

import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const ISO_WEEK = process.env.WEEKLY_BRIEF_ISO_WEEK || getIsoWeekLabel()
const MODEL = 'claude-haiku-4-5-20251001'
const MAX_TOKENS = 600
const RATE_LIMIT_MS = 1000

export const TARGET_TEAMS = [
  'brazil',
  'france',
  'england',
  'germany',
  'argentina',
  'portugal',
  'spain',
  'netherlands',
  'belgium',
  'italy',
  'japan',
  'usa',
]

const SYSTEM_PROMPT = `You are the Kick Oracle Desk — a dossier-style football intelligence writer.
Your voice is contrarian-aware, dry, never breathless. You write as if briefing
a tactical scout, not selling tickets. Use third-person team voice ("they",
"this side", "this team"). Every bullet must stand alone — never use "First",
"Second", "Also", or numbered openers. Keep each bullet under 140 characters.
Avoid clichés (no "all eyes on", no "make-or-break"). Prefer concrete reads
over hype. Output strict JSON — nothing outside the JSON object.`

// ── Pure helpers (exported for tests) ────────────────────────────────────

export function getIsoWeekLabel(input = new Date()) {
  const date = new Date(Date.UTC(input.getUTCFullYear(), input.getUTCMonth(), input.getUTCDate()))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)

  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const dayOfYear = Math.floor((date.getTime() - yearStart.getTime()) / 86_400_000) + 1
  const week = Math.ceil(dayOfYear / 7)

  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

/**
 * Assemble the user prompt for a single team. Pure so tests can assert the
 * team's structured signals all appear in the prompt body.
 */
export function buildUserPrompt(team, topScorer, signalPlayer, marketEdge) {
  const edgeLine = marketEdge
    ? `Market edge: ${(marketEdge.edgePct * 100).toFixed(1)}% vs ${marketEdge.bookSource}`
    : 'Market edge: not available this week'
  return [
    `Team: ${team.name} (FIFA #${team.fifaRanking}, Group ${team.group})`,
    `Coach: ${team.coachName}`,
    `Archetype read: ${team.archetypeMatch}`,
    `Camp morale: ${team.morale}/100 · stability: ${team.stability}/100 · chemistry: ${team.chemistry}/100`,
    `Top scorer: ${topScorer ? `${topScorer.name} (${topScorer.goals} goals, rating ${topScorer.rating})` : 'no clear leader'}`,
    `Signal carrier: ${signalPlayer ? `${signalPlayer.name} (${signalPlayer.position}, rating ${signalPlayer.rating})` : 'rotation read unclear'}`,
    edgeLine,
    `Key insight on file: ${team.keyInsight || 'none recorded'}`,
    '',
    'Produce exactly 4 bullets covering different angles (form, market, tactical, personnel).',
    'Return strict JSON: {"bullets": ["...", "...", "...", "..."]}.',
    'Each bullet ≤140 chars, no leading numbering, dossier voice.',
  ].join('\n')
}

/**
 * Tolerant JSON parser for LLM output — strips markdown fences, trims, and
 * trailing-commas. Exported for tests.
 */
export function parseBulletsJson(raw) {
  if (typeof raw !== 'string') throw new Error('non-string LLM output')
  // Strip ```json fences if present.
  let cleaned = raw.trim()
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim()
  }
  // Permit trailing commas inside arrays/objects.
  cleaned = cleaned.replace(/,(\s*[\]}])/g, '$1')
  let parsed
  try {
    parsed = JSON.parse(cleaned)
  } catch (err) {
    throw new Error(`JSON parse failed: ${err.message}`)
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.bullets)) {
    throw new Error('payload missing bullets array')
  }
  const bullets = parsed.bullets
    .filter((b) => typeof b === 'string')
    .map((b) => b.trim())
    .filter((b) => b.length > 0)
  if (bullets.length < 1) throw new Error('zero usable bullets after parse')
  // Hard-cap to 4 and length to 200 chars (defence in depth — model is told 140).
  return bullets.slice(0, 4).map((b) => (b.length > 200 ? b.slice(0, 197) + '…' : b))
}

function hashPrompt(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 32)
}

function pickTopScorer(players) {
  if (!players || players.length === 0) return null
  let best = players[0]
  for (const p of players) {
    if (p.goals > best.goals || (p.goals === best.goals && p.rating > best.rating)) {
      best = p
    }
  }
  return best
}

function pickSignalPlayer(players, excludeSlug) {
  if (!players || players.length === 0) return null
  const pool = excludeSlug ? players.filter((p) => p.slug !== excludeSlug) : players
  if (pool.length === 0) return players[0]
  return pool.reduce((best, p) => (p.rating > best.rating ? p : best), pool[0])
}

/**
 * Manual / stub fallback bullets — used when LLM is unavailable. Mirrors the
 * shape of `src/lib/intelligence/press-box-brief.ts` but stripped to the
 * minimum needed by the script so we can run without dynamic-importing TS.
 */
export function computeManualBullets(team, players) {
  const topScorer = pickTopScorer(players)
  const signalPlayer = pickSignalPlayer(players, topScorer?.slug)
  const topScorerName = topScorer?.name ?? 'the senior striker'
  const topScorerGoals = topScorer?.goals ?? 0
  const signalName = signalPlayer?.name ?? topScorerName

  return [
    `${team.name} carry a settled spine into matchday — the ${team.archetypeMatch.split('—')[0].trim()} read still tracks.`,
    `${topScorerName} (${topScorerGoals} goals) is the closest thing this side has to a banker.`,
    `Camp morale sits at ${team.morale} — a quiet edge most desks are still pricing flat.`,
    `${team.coachName} keeps shaping the run-of-play around ${signalName} — watch the half-spaces.`,
  ]
}

// ── LLM call ─────────────────────────────────────────────────────────────

async function callAnthropic(anthropic, systemPrompt, userPrompt) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  })
  const block = response.content.find((b) => b.type === 'text')
  if (!block || !block.text) throw new Error('empty LLM response')
  return { text: block.text, usage: response.usage }
}

async function generateBulletsForTeam({ anthropic, team, players, marketEdge }) {
  const topScorer = pickTopScorer(players)
  const signalPlayer = pickSignalPlayer(players, topScorer?.slug)
  const userPrompt = buildUserPrompt(team, topScorer, signalPlayer, marketEdge)
  const promptHash = hashPrompt(SYSTEM_PROMPT + '\n' + userPrompt)

  if (!anthropic) {
    return {
      bullets: computeManualBullets(team, players).map((text) => ({ text })),
      model: 'manual',
      promptHash,
      usage: null,
    }
  }

  try {
    const first = await callAnthropic(anthropic, SYSTEM_PROMPT, userPrompt)
    try {
      const bullets = parseBulletsJson(first.text)
      return {
        bullets: bullets.map((text) => ({ text })),
        model: MODEL,
        promptHash,
        usage: first.usage,
      }
    } catch {
      // One stricter retry — emphasise the JSON contract.
      const retry = await callAnthropic(
        anthropic,
        SYSTEM_PROMPT,
        userPrompt + '\n\nReturn ONLY the JSON object. No prose, no markdown fences.',
      )
      const bullets = parseBulletsJson(retry.text)
      return {
        bullets: bullets.map((text) => ({ text })),
        model: MODEL,
        promptHash,
        usage: retry.usage,
      }
    }
  } catch (err) {
    console.warn(`[weekly-brief] LLM failed for ${team.slug}: ${err.message} — falling back to manual stub`)
    return {
      bullets: computeManualBullets(team, players).map((text) => ({ text })),
      model: 'manual',
      promptHash,
      usage: null,
    }
  }
}

// ── Supabase write ───────────────────────────────────────────────────────

async function upsertBrief(client, row) {
  const { error } = await client
    .from('team_weekly_brief')
    .upsert(row, { onConflict: 'team_slug,iso_week' })
  if (error) throw new Error(`team_weekly_brief upsert failed: ${error.message}`)
}

// ── Main ─────────────────────────────────────────────────────────────────

async function main() {
  const apiKey = process.env.ANTHROPIC_API_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  let anthropic = null
  if (apiKey) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk')
    anthropic = new Anthropic({ apiKey })
    console.log('[weekly-brief] ANTHROPIC_API_KEY detected — using LLM generation')
  } else {
    console.log('[weekly-brief] ANTHROPIC_API_KEY not set — writing manual fallback bullets')
  }

  // Dynamic-import TS source via tsx loader if available, else fall back to
  // a JSON snapshot. Most maintainers will run this via `npm run` which uses
  // tsx; bare node will hit the JSON path.
  let TEAMS
  let PLAYERS
  try {
    const teamsMod = await import(`${ROOT}/src/data/teams-meta.ts`)
    const playersMod = await import(`${ROOT}/src/data/players-data.ts`)
    TEAMS = teamsMod.TEAMS
    PLAYERS = playersMod.PLAYERS
  } catch (err) {
    console.error('[weekly-brief] Failed to load team/player data — make sure to run via tsx/ts-node:')
    console.error(`  ${err.message}`)
    process.exit(1)
  }

  const teamsBySlug = new Map(TEAMS.map((t) => [t.slug, t]))
  const playersByTeam = new Map()
  for (const p of PLAYERS) {
    const arr = playersByTeam.get(p.teamSlug) ?? []
    arr.push(p)
    playersByTeam.set(p.teamSlug, arr)
  }

  const results = []
  for (const slug of TARGET_TEAMS) {
    const team = teamsBySlug.get(slug)
    if (!team) {
      console.warn(`[weekly-brief] Team not found in dataset: ${slug} — skipping`)
      continue
    }
    const players = playersByTeam.get(slug) ?? []
    const out = await generateBulletsForTeam({ anthropic, team, players, marketEdge: null })
    results.push({ team_slug: slug, ...out })
    if (anthropic) await new Promise((r) => setTimeout(r, RATE_LIMIT_MS))
  }

  // Console preview.
  for (const r of results) {
    console.log(`\n— ${r.team_slug} (${r.model}) —`)
    for (const b of r.bullets) console.log(`  • ${b.text}`)
  }

  // Persist.
  if (supabaseUrl && supabaseKey) {
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
    for (const r of results) {
      await upsertBrief(supabase, {
        team_slug: r.team_slug,
        iso_week: ISO_WEEK,
        bullets: r.bullets,
        model: r.model,
        prompt_hash: r.promptHash,
      })
    }
    console.log(`\n[weekly-brief] Upserted ${results.length} briefs to Supabase`)
  } else {
    const outPath = path.join(ROOT, 'reports', `team-weekly-brief-${ISO_WEEK}.json`)
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(
      outPath,
      JSON.stringify(
        results.map((r) => ({
          team_slug: r.team_slug,
          iso_week: ISO_WEEK,
          bullets: r.bullets,
          model: r.model,
          prompt_hash: r.promptHash,
        })),
        null,
        2,
      ),
      'utf8',
    )
    console.log(`\n[weekly-brief] No Supabase creds — wrote dump to ${outPath}`)
  }

  // Cost summary if LLM was used.
  const usageSummary = results
    .filter((r) => r.usage)
    .reduce(
      (acc, r) => ({
        input: acc.input + (r.usage.input_tokens ?? 0),
        output: acc.output + (r.usage.output_tokens ?? 0),
      }),
      { input: 0, output: 0 },
    )
  if (usageSummary.input + usageSummary.output > 0) {
    const cost =
      (usageSummary.input / 1_000_000) * 0.25 +
      (usageSummary.output / 1_000_000) * 1.25
    console.log(
      `[weekly-brief] LLM tokens: ${usageSummary.input} in, ${usageSummary.output} out — est. cost $${cost.toFixed(4)}`,
    )
  }
}

// Only run main() when executed directly, not when imported by tests.
const isDirectRun =
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith('generate-weekly-brief.mjs')

if (isDirectRun) {
  main().catch((err) => {
    console.error('[weekly-brief] Fatal:', err)
    process.exit(1)
  })
}

export const _internal = { ISO_WEEK, MODEL, SYSTEM_PROMPT, hashPrompt, getIsoWeekLabel }
