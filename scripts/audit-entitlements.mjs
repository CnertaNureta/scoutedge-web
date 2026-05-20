#!/usr/bin/env node
// Read-only verification that the paywall + Phase 2 tables exist and are reachable.
// Run: node --env-file=.env.local scripts/audit-entitlements.mjs
//
// Exits 0 iff every expected object is present. Useful as a pre-launch gate
// and to confirm a migration apply landed cleanly.
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}
const supabase = createClient(url, key, { auth: { persistSession: false } })

let allOk = true
async function checkTable(name) {
  const { count, error } = await supabase.from(name).select('*', { count: 'exact', head: true })
  if (error) {
    console.log(`  ❌ ${name}: ${error.code} ${error.message}`)
    allOk = false
  } else {
    console.log(`  ✅ ${name}: exists (rows=${count})`)
  }
}

async function checkRpc(name, params) {
  const { error } = await supabase.rpc(name, params)
  if (error) {
    console.log(`  ❌ ${name}(): ${error.code} ${error.message}`)
    allOk = false
  } else {
    console.log(`  ✅ ${name}(): callable`)
  }
}

console.log('=== v4 paywall tables ===')
await checkTable('user_entitlements')
await checkTable('subscriptions')

console.log('\n=== Fan cards & badges (20260414) ===')
await checkTable('user_fan_cards')
await checkTable('user_earned_badges')

console.log('\n=== Match interactions (20260420) ===')
await checkTable('match_comments')
await checkTable('comment_likes')
await checkTable('match_reactions')
await checkTable('match_polls')
await checkTable('poll_options')
await checkTable('user_poll_votes')
await checkTable('match_presence')
await checkTable('match_reaction_counts')
await checkRpc('get_match_viewer_count', {
  p_match_id: '00000000-0000-0000-0000-000000000000',
})

console.log('\n=== Team weekly brief (20260516) ===')
await checkTable('team_weekly_brief')

console.log('\n=== PII-safe surface (20260427 fix) ===')
await checkTable('public_profiles')

console.log('\n=== user_profiles tier distribution ===')
{
  const { data, error } = await supabase.from('user_profiles').select('subscription_tier')
  if (error) {
    console.log(`  error: ${error.message}`)
    allOk = false
  } else {
    const counts = new Map()
    for (const r of data) counts.set(r.subscription_tier, (counts.get(r.subscription_tier) ?? 0) + 1)
    for (const [k, v] of counts) console.log(`  ${v}  ${k}`)
  }
}

process.exit(allOk ? 0 : 1)
