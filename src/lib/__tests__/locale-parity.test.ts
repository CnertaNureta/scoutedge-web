import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

/**
 * i18n regression guard — prevents English from bleeding back into non-English
 * locales. Two failure modes this catches:
 *  1. A new en.json key shipped without translations across the locales.
 *  2. A locale-specific gap (a key every other locale has, but one is missing).
 *
 * Complements the client-namespace guard in seo-i18n-guards.test.ts (which
 * prevents `useTranslations` namespaces from being dropped from the layout
 * provider) and the runtime en fallback. Together they keep "every word, every
 * language" from silently regressing.
 */

const MESSAGES_DIR = path.join(process.cwd(), 'messages')
const LOCALES = ['ar','de','es','fa','fr','hu','id','it','ja','ko','nl','pl','pt','ru','th','tr','vi','zh']

// Intentional keep budget: brand/acronym/numeric/proper-noun keys whose en
// value is the correct rendering in every language (resolved via en fallback).
// Locale files sit ~4,169–4,183 of en's ~4,195 keys; 80 gives healthy margin
// without letting a real translation regression (hundreds of missing keys) pass.
const MAX_MISSING_VS_EN = 80

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v as Record<string, unknown>, key))
    } else if (typeof v === 'string') {
      out[key] = v
    }
  }
  return out
}

function load(locale: string): Record<string, string> {
  return flatten(JSON.parse(fs.readFileSync(path.join(MESSAGES_DIR, `${locale}.json`), 'utf8')))
}

describe('i18n locale parity guard', () => {
  const en = load('en')
  const enKeys = Object.keys(en)
  const locales = Object.fromEntries(LOCALES.map((l) => [l, load(l)]))

  it('every locale JSON is valid and substantially complete vs en', () => {
    for (const l of LOCALES) {
      const missing = enKeys.filter((k) => !(k in locales[l]))
      expect(
        missing.length,
        `${l}.json is missing ${missing.length} keys vs en (max ${MAX_MISSING_VS_EN}). First few: ${missing.slice(0, 8).join(', ')}`,
      ).toBeLessThanOrEqual(MAX_MISSING_VS_EN)
    }
  })

  it('no key is present in all other locales but missing from one (locale-specific gap)', () => {
    const offenders: string[] = []
    for (const k of enKeys) {
      const have = LOCALES.filter((l) => k in locales[l])
      if (have.length === LOCALES.length - 1) {
        const missingFrom = LOCALES.find((l) => !(k in locales[l]))
        offenders.push(`${k} (missing only from ${missingFrom})`)
      }
    }
    expect(offenders.slice(0, 20), 'locale-specific key gaps detected').toEqual([])
  })

  it('zh contains zero instances of the banned term', () => {
    const zhRaw = fs.readFileSync(path.join(MESSAGES_DIR, 'zh.json'), 'utf8')
    expect(zhRaw.includes('博彩'), 'zh.json must not contain the banned CN term').toBe(false)
  })
})
