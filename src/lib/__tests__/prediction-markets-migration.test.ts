import fs from 'fs'
import path from 'path'
import { describe, expect, it } from 'vitest'

const migrationPath = path.resolve(
  process.cwd(),
  'supabase/migrations/20260520_create_prediction_markets.sql',
)
const migrationSource = fs.readFileSync(migrationPath, 'utf8')

describe('prediction markets migration', () => {
  it('uses the shared updated_at helper and idempotent trigger creation', () => {
    expect(migrationSource).toContain('execute function update_updated_at();')
    expect(migrationSource).not.toContain('update_updated_at_column')
    expect(migrationSource).toContain(
      'drop trigger if exists prediction_markets_set_updated_at on prediction_markets;',
    )
    expect(migrationSource).toContain(
      'drop trigger if exists prediction_leaderboard_set_updated_at on prediction_leaderboard;',
    )
  })

  it('keeps denormalized market vote counts in sync with vote rows', () => {
    expect(migrationSource).toContain(
      'create or replace function refresh_prediction_market_vote_counts(p_market_id uuid)',
    )
    expect(migrationSource).toContain(
      'drop trigger if exists match_predictions_refresh_market_votes on match_predictions;',
    )
    expect(migrationSource).toContain(
      'after insert or update or delete on match_predictions',
    )
    expect(migrationSource).toContain('jsonb_object_agg(option_id, option_votes)')
  })
})
