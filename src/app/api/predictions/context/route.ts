import { NextRequest, NextResponse } from 'next/server'
import { MATCH_CONTEXT_MODEL_VERSION } from '@/lib/prediction-context'
import type { PredictionContextRecord } from '@/lib/prediction-context'
import { getPredictionContextByMatchId, getPredictionContextByTeamPair, getPredictionContexts } from '@/lib/data-service'
import { withOptionalAuth, checkEntitlement } from '@/lib/api-auth'
import { getSupabaseAdmin } from '@/lib/supabase-server'
import type { User } from '@supabase/supabase-js'

type TeamSummary = {
  slug: string | null
  name: string | null
  flag?: string | null
}

type PredictionMatchRow = {
  id: string
  round: string
  group_code: string | null
  home_team: TeamSummary | TeamSummary[] | null
  away_team: TeamSummary | TeamSummary[] | null
  home_placeholder_slug: string | null
  away_placeholder_slug: string | null
  kickoff_utc: string
  match_status: string
}

function firstRelation<T>(relation: T | T[] | null): T | null {
  return Array.isArray(relation) ? relation[0] ?? null : relation
}

function serializeTeam(team: TeamSummary | TeamSummary[] | null): TeamSummary | null {
  const resolved = firstRelation(team)
  if (!resolved?.slug || !resolved.name) return null

  return {
    slug: resolved.slug,
    name: resolved.name,
    flag: '',
  }
}

async function getUpcomingPredictionMatches() {
  const { data, error } = await getSupabaseAdmin()
    .from('matches')
    .select(`
      id, round, group_code, home_placeholder_slug, away_placeholder_slug, kickoff_utc, match_status,
      home_team:teams!home_team_id(slug, name),
      away_team:teams!away_team_id(slug, name)
    `)
    .eq('match_status', 'scheduled')
    .gt('kickoff_utc', new Date().toISOString())
    .order('kickoff_utc', { ascending: true })
    .limit(64)

  if (error) {
    throw error
  }

  return ((data ?? []) as PredictionMatchRow[]).map((match) => ({
    id: match.id,
    round: match.round,
    group_code: match.group_code,
    home_team: serializeTeam(match.home_team),
    away_team: serializeTeam(match.away_team),
    home_placeholder_slug: match.home_placeholder_slug,
    away_placeholder_slug: match.away_placeholder_slug,
    kickoff_utc: match.kickoff_utc,
    match_status: match.match_status,
  }))
}

function redactContext(record: PredictionContextRecord): Record<string, unknown> {
  const ctx = record.match_context
  return {
    match_id: record.match_id,
    home_team_slug: record.home_team_slug,
    away_team_slug: record.away_team_slug,
    model_version: record.model_version,
    match_context: {
      match_id: ctx.match_id,
      model_version: ctx.model_version,
      source_inputs: ctx.source_inputs,
      fixture: ctx.fixture,
      home_team: {
        slug: ctx.home_team.slug,
        name: ctx.home_team.name,
        flag: ctx.home_team.flag,
        confederation: ctx.home_team.confederation,
        fifa_ranking: ctx.home_team.fifa_ranking,
      },
      away_team: {
        slug: ctx.away_team.slug,
        name: ctx.away_team.name,
        flag: ctx.away_team.flag,
        confederation: ctx.away_team.confederation,
        fifa_ranking: ctx.away_team.fifa_ranking,
      },
      probabilities: {
        home_win: ctx.probabilities.home_win,
        draw: ctx.probabilities.draw,
        away_win: ctx.probabilities.away_win,
        favorite: ctx.probabilities.favorite,
      },
      key_factors: [],
      confidence_interval: null,
      _redacted: true,
    },
  }
}

async function hasPremiumAccess(user: User | null, matchId?: string): Promise<boolean> {
  if (!user) return false
  const scope = matchId ?? undefined
  return checkEntitlement(user.id, 'prediction', scope)
}

export const GET = withOptionalAuth(async (request: NextRequest, user: User | null) => {
  const { searchParams } = new URL(request.url)
  const matchId = searchParams.get('match_id')
  const homeTeamSlug = searchParams.get('home_team_slug')
  const awayTeamSlug = searchParams.get('away_team_slug')

  if (matchId) {
    const record = getPredictionContextByMatchId(matchId)
    if (!record) {
      return NextResponse.json(
        { error: `Prediction context not found for match_id=${matchId}` },
        { status: 404 }
      )
    }

    const premium = await hasPremiumAccess(user, matchId)
    return NextResponse.json(premium ? record : redactContext(record))
  }

  if (homeTeamSlug && awayTeamSlug) {
    const record = getPredictionContextByTeamPair(homeTeamSlug, awayTeamSlug)
    if (!record) {
      return NextResponse.json(
        { error: `Prediction context not found for ${homeTeamSlug} vs ${awayTeamSlug}` },
        { status: 404 }
      )
    }

    const premium = await hasPremiumAccess(user, record.match_id)
    return NextResponse.json(premium ? record : redactContext(record))
  }

  const premium = await hasPremiumAccess(user)
  const items = getPredictionContexts()
  const matches = await getUpcomingPredictionMatches()

  return NextResponse.json({
    model_version: MATCH_CONTEXT_MODEL_VERSION,
    total: items.length,
    items: premium ? items : items.map(redactContext),
    matches,
  })
})
