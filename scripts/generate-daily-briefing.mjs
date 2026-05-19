#!/usr/bin/env node
/**
 * Generate the daily World Cup 2026 briefing MDX from fresh signals.
 *
 * Inputs (env):
 *   ANTHROPIC_API_KEY     — required
 *   BRIEFING_MODEL        — optional, defaults to claude-sonnet-4-6
 *   BRIEFING_DATE         — optional override (YYYY-MM-DD), defaults to today (UTC)
 *   KICKOFF_DATE          — defaults to 2026-06-11
 *
 * Output:
 *   src/content/blog/world-cup-2026-briefing-YYYY-MM-DD.md
 *
 * Exit codes:
 *   0 success (file written or already exists)
 *   2 missing API key
 *   3 model call failed
 *   4 frontmatter validation failed
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = path.resolve(__dirname, '..')
const BLOG_DIR = path.join(REPO_ROOT, 'src/content/blog')
const MODEL = process.env.BRIEFING_MODEL ?? 'claude-sonnet-4-6'
const KICKOFF = new Date(process.env.KICKOFF_DATE ?? '2026-06-11T00:00:00Z')

function todayIsoUtc() {
  return process.env.BRIEFING_DATE ?? new Date().toISOString().slice(0, 10)
}

function daysUntil(dateIso, target) {
  const a = new Date(`${dateIso}T00:00:00Z`).getTime()
  const b = target.getTime()
  return Math.round((b - a) / 86400000)
}

function ymdToHuman(dateIso) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const [y, m, d] = dateIso.split('-').map(Number)
  return `${months[m - 1]} ${d}, ${y}`
}

async function recentBriefingContext() {
  try {
    const files = (await fs.readdir(BLOG_DIR))
      .filter((f) => f.startsWith('world-cup-2026-briefing-') && f.endsWith('.md'))
      .sort()
      .slice(-3)
    const recent = []
    for (const f of files) {
      const raw = await fs.readFile(path.join(BLOG_DIR, f), 'utf8')
      const title = raw.match(/^title:\s*"([^"]+)"/m)?.[1]
      const desc = raw.match(/^description:\s*"([^"]+)"/m)?.[1]
      const date = raw.match(/^date:\s*"([^"]+)"/m)?.[1]
      if (title && date) recent.push({ date, title, description: desc ?? '' })
    }
    return recent
  } catch {
    return []
  }
}

function buildPrompt({ dateIso, days, recent }) {
  const recentBlock = recent
    .map((r) => `- ${r.date}: ${r.title}\n  ${r.description}`)
    .join('\n')
  return `You are KickOracle's AI sports desk. Draft today's daily briefing for ${ymdToHuman(dateIso)}.

Hard requirements:
- Output ONLY a single Markdown document, no preamble, no code fences.
- Start with YAML frontmatter delimited by --- on its own lines.
- Frontmatter fields, in this exact order:
    title: "World Cup 2026 Daily Briefing: <punchy headline> — <Month D>"
    description: "<155-char max meta description, must read naturally; include 'KickOracle'>"
    keywords:
      - "<5 to 7 long-tail keywords>"
    date: "${dateIso}"
    lastUpdated: "${dateIso}"
    author: "KickOracle AI"
    slug: "world-cup-2026-briefing-${dateIso}"
    category: "Daily Briefing"
    contentType: "daily_briefing"
    relatedTeamIds: ["<lowercased-kebab team slugs, 2 to 5 entries>"]
- After frontmatter, render the briefing body in Markdown:
    # World Cup 2026 Daily Briefing — <Month D, YYYY>
    **${days} days to kickoff.** <one-paragraph lede summarising today's three angles>
    ---
    ## <Angle 1 — story name>
    <2-3 paragraphs; cite at least one specific stat the model implies; never fabricate scores>
    ## <Angle 2 — story name>
    <2-3 paragraphs>
    ## <Angle 3 — story name>
    <2-3 paragraphs>
    ## What to watch next
    <single paragraph forecasting tomorrow's likely beats>
- Tone: professional sports-analyst with mild opinion. No emoji. No clickbait.
- Length: aim for 700-1000 words of body (excluding frontmatter).
- Do NOT invent match results. Probabilities and trends are fine; final scores are off-limits.
- All probability changes must be plausible (typical 1-6 percentage-point moves week-over-week).
- relatedTeamIds must be drawn from real World Cup 2026 qualifiers using lowercase-kebab slugs (e.g. "brazil", "south-korea", "saudi-arabia").

Recent briefings to avoid duplicating angles from:
${recentBlock || '(none)'}

Today's anchor facts you can lean on:
- Kickoff: ${KICKOFF.toISOString().slice(0, 10)} (${days} days away).
- It is currently the pre-tournament window; squads are being announced and friendlies are ongoing.
- ScoutEdge intelligence modules track: Chemistry Index, ELO, Pressure Index, BigGameFootprint, model-vs-market edge.

Begin output now with the opening --- line.`
}

async function callClaude(prompt) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    console.error('Missing ANTHROPIC_API_KEY')
    process.exit(2)
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }],
    }),
  })
  if (!res.ok) {
    console.error('Claude API error', res.status, await res.text())
    process.exit(3)
  }
  const data = await res.json()
  const text = data?.content?.[0]?.text
  if (!text) {
    console.error('Empty Claude response', JSON.stringify(data).slice(0, 500))
    process.exit(3)
  }
  return text
}

function validateFrontmatter(mdx, dateIso) {
  if (!mdx.startsWith('---\n')) return 'missing opening ---'
  const end = mdx.indexOf('\n---', 4)
  if (end < 0) return 'missing closing ---'
  const block = mdx.slice(4, end)
  const required = ['title:', 'description:', 'date:', 'slug:', 'contentType:']
  for (const k of required) if (!block.includes(k)) return `missing field ${k}`
  if (!block.includes(`"${dateIso}"`)) return 'date does not match target date'
  return null
}

async function main() {
  const dateIso = todayIsoUtc()
  const days = daysUntil(dateIso, KICKOFF)
  const outPath = path.join(BLOG_DIR, `world-cup-2026-briefing-${dateIso}.md`)

  try {
    await fs.access(outPath)
    console.log(`Briefing already exists: ${outPath}`)
    return
  } catch {
    /* not present — proceed */
  }

  const recent = await recentBriefingContext()
  const prompt = buildPrompt({ dateIso, days, recent })
  const mdx = await callClaude(prompt)
  const err = validateFrontmatter(mdx, dateIso)
  if (err) {
    console.error('Frontmatter validation failed:', err)
    console.error('Raw output (first 600 chars):\n', mdx.slice(0, 600))
    process.exit(4)
  }

  await fs.writeFile(outPath, mdx, 'utf8')
  console.log(`Wrote ${outPath} (${mdx.length} bytes)`)
}

main().catch((e) => {
  console.error('Briefing generation crashed:', e)
  process.exit(1)
})
