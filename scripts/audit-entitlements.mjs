#!/usr/bin/env node
// Read-only verification that the v4 paywall tables exist and are reachable.
// Run: node --env-file=.env.local scripts/audit-entitlements.mjs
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

console.log('=== v4 paywall tables ===')
await checkTable('user_entitlements')
await checkTable('subscriptions')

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
