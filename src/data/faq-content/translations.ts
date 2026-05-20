/**
 * Aggregated localized FAQ translations.
 *
 * Generated once via Anthropic Claude (sonnet-4-6) batched per locale, then
 * curated by hand. Brand name "KickOracle" is preserved as-is in every
 * locale. Proper nouns (FIFA, MetLife Stadium, host city names) and dates
 * (2026-06-11, 2026-07-19, 2025-12-05) are kept verbatim.
 *
 * If you add a new locale, add a `<locale>.ts` next to this file exporting a
 * `FAQ_GROUPS_<LOCALE>` constant and reference it here.
 */

import type { FaqEntry, FaqHub } from '../faq-content'
import type { Locale } from '@/i18n/routing'

import { FAQ_GROUPS_ES } from './es'
import { FAQ_GROUPS_ZH } from './zh'
import { FAQ_GROUPS_PT } from './pt'
import { FAQ_GROUPS_AR } from './ar'
import { FAQ_GROUPS_FR } from './fr'
import { FAQ_GROUPS_JA } from './ja'
import { FAQ_GROUPS_KO } from './ko'
import { FAQ_GROUPS_DE } from './de'
import { FAQ_GROUPS_IT } from './it'
import { FAQ_GROUPS_NL } from './nl'
import { FAQ_GROUPS_TR } from './tr'
import { FAQ_GROUPS_PL } from './pl'
import { FAQ_GROUPS_ID } from './id'
import { FAQ_GROUPS_RU } from './ru'
import { FAQ_GROUPS_FA } from './fa'
import { FAQ_GROUPS_TH } from './th'
import { FAQ_GROUPS_VI } from './vi'
import { FAQ_GROUPS_HU } from './hu'

export type FaqGroups = Record<FaqHub, FaqEntry[]>

export const TRANSLATED_FAQ_GROUPS: Partial<Record<Locale, FaqGroups>> = {
  es: FAQ_GROUPS_ES,
  zh: FAQ_GROUPS_ZH,
  pt: FAQ_GROUPS_PT,
  ar: FAQ_GROUPS_AR,
  fr: FAQ_GROUPS_FR,
  ja: FAQ_GROUPS_JA,
  ko: FAQ_GROUPS_KO,
  de: FAQ_GROUPS_DE,
  it: FAQ_GROUPS_IT,
  nl: FAQ_GROUPS_NL,
  tr: FAQ_GROUPS_TR,
  pl: FAQ_GROUPS_PL,
  id: FAQ_GROUPS_ID,
  ru: FAQ_GROUPS_RU,
  fa: FAQ_GROUPS_FA,
  th: FAQ_GROUPS_TH,
  vi: FAQ_GROUPS_VI,
  hu: FAQ_GROUPS_HU,
}
