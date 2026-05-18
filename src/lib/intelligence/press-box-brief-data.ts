/**
 * Server-side adapter for the `team_weekly_brief` Supabase table.
 *
 * Reads the LLM-generated weekly brief for a given (team_slug, iso_week) pair.
 * Returns null whenever:
 *   - Supabase env vars are not configured
 *   - The query errors
 *   - No row matches
 *   - The row's bullets payload is malformed
 *
 * The PressBoxBrief component falls back to `computePressBoxBrief` in those
 * cases so the page never goes empty.
 */
import 'server-only'

import { getSupabaseAdmin } from '@/lib/supabase-server'

export interface StoredBriefBullet {
  templateId?: string
  text: string
}

export interface StoredBrief {
  bullets: StoredBriefBullet[]
  model: string
  generatedAt: string
  isoWeek: string
}

interface TeamWeeklyBriefRow {
  team_slug: string
  iso_week: string
  generated_at: string
  bullets: unknown
  model: string
  prompt_hash: string | null
}

// Hard cap so the component never tries to render a runaway payload.
const MAX_BULLETS = 8

function isConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  )
}

function normaliseBullets(raw: unknown): StoredBriefBullet[] | null {
  if (!Array.isArray(raw)) return null
  const out: StoredBriefBullet[] = []
  for (const entry of raw) {
    if (entry && typeof entry === 'object') {
      const obj = entry as Record<string, unknown>
      const text = typeof obj.text === 'string' ? obj.text.trim() : ''
      const templateId =
        typeof obj.templateId === 'string' && obj.templateId.length > 0
          ? obj.templateId
          : undefined
      if (text.length > 0) {
        out.push({ text, templateId })
      }
    } else if (typeof entry === 'string') {
      const trimmed = entry.trim()
      if (trimmed.length > 0) out.push({ text: trimmed })
    }
    if (out.length >= MAX_BULLETS) break
  }
  return out.length > 0 ? out : null
}

/**
 * Compute the current ISO week label in the form "YYYY-Www" used as the
 * unique key in `team_weekly_brief`. Anchored to the same week the stub
 * uses so the seed migration's rows match this lookup until the cron lands.
 */
export function currentIsoWeekLabel(now: Date = new Date()): string {
  // ISO 8601 week numbering — Thursday determines the week year.
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const dayNumber = target.getUTCDay() === 0 ? 7 : target.getUTCDay()
  target.setUTCDate(target.getUTCDate() + 4 - dayNumber)
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1))
  const weekNumber = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return `${target.getUTCFullYear()}-W${String(weekNumber).padStart(2, '0')}`
}

/**
 * Fetch the most recent brief for the team. Prefers an exact-iso_week match,
 * falls back to the latest generated_at within the same team_slug so a
 * slightly-stale brief still renders during a missed cron run.
 */
export async function getStoredBrief(
  teamSlug: string,
  isoWeek: string,
): Promise<StoredBrief | null> {
  if (!isConfigured()) return null

  try {
    const admin = getSupabaseAdmin()

    const exact = await admin
      .from('team_weekly_brief')
      .select('team_slug, iso_week, generated_at, bullets, model, prompt_hash')
      .eq('team_slug', teamSlug)
      .eq('iso_week', isoWeek)
      .maybeSingle()

    const row: TeamWeeklyBriefRow | null = exact.data
      ? (exact.data as TeamWeeklyBriefRow)
      : await admin
          .from('team_weekly_brief')
          .select('team_slug, iso_week, generated_at, bullets, model, prompt_hash')
          .eq('team_slug', teamSlug)
          .order('generated_at', { ascending: false })
          .limit(1)
          .maybeSingle()
          .then((r) => (r.data as TeamWeeklyBriefRow | null) ?? null)

    if (!row) return null

    const bullets = normaliseBullets(row.bullets)
    if (!bullets) return null

    return {
      bullets,
      model: row.model,
      generatedAt: row.generated_at,
      isoWeek: row.iso_week,
    }
  } catch {
    return null
  }
}

export const PRESS_BOX_BRIEF_DATA_INTERNAL = {
  normaliseBullets,
  MAX_BULLETS,
}
