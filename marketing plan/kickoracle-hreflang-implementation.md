# KickOracle — hreflang Implementation Guide (Next.js + next-intl)

**Why this matters (single sentence):** Without hreflang, Google can't tell that `/en/teams/spain`, `/es/teams/spain`, `/zh/teams/spain`, and 16 other language variants are the **same page** in **different languages**, so it picks one to rank in every market and silently de-prioritizes or duplicate-content-flags the rest — destroying the 19-language moat KickOracle has already paid to build.

**Stack assumption:** Next.js 13+ App Router with `next-intl`. Based on the URL pattern (`/en/...`, `/es/...`, `/zh/...`) and the `meta-next-size-adjust` tag in fetched headers, this is almost certainly the stack. If you're on a different setup (pages router, `next-i18next`, or custom), search for "alternate" in the codebase first — the patterns translate but the file paths differ.

---

## 1. The 19 locale codes — single source of truth

Create or update `src/i18n/locales.ts`:

```typescript
// src/i18n/locales.ts

export const locales = [
  'en',  // English
  'es',  // Español
  'zh',  // 中文 (Simplified Chinese)
  'pt',  // Português (Brazil-leaning content)
  'ar',  // العربية (right-to-left)
  'fr',  // Français
  'ja',  // 日本語
  'ko',  // 한국어
  'de',  // Deutsch
  'it',  // Italiano
  'nl',  // Nederlands
  'tr',  // Türkçe
  'pl',  // Polski
  'id',  // Bahasa Indonesia
  'ru',  // Русский
  'fa',  // فارسی (right-to-left)
  'th',  // ไทย
  'vi',  // Tiếng Việt
  'hu',  // Magyar
] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

// Map locale → hreflang code (ISO 639-1 plus region where helpful)
// Use bare language codes by default — region codes only when targeting
// a specific country variant (e.g., zh-CN vs zh-TW)
export const hreflangMap: Record<Locale, string> = {
  en: 'en',
  es: 'es',
  zh: 'zh-Hans',  // Explicitly Simplified Chinese; use zh-Hant if you ship Traditional
  pt: 'pt-BR',    // Brazil-targeted Portuguese (vs pt-PT for Portugal)
  ar: 'ar',
  fr: 'fr',
  ja: 'ja',
  ko: 'ko',
  de: 'de',
  it: 'it',
  nl: 'nl',
  tr: 'tr',
  pl: 'pl',
  id: 'id',
  ru: 'ru',
  fa: 'fa',
  th: 'th',
  vi: 'vi',
  hu: 'hu',
};

// og:locale uses the 5-character IETF tag, different from hreflang
export const ogLocaleMap: Record<Locale, string> = {
  en: 'en_US',
  es: 'es_ES',
  zh: 'zh_CN',
  pt: 'pt_BR',
  ar: 'ar_AR',
  fr: 'fr_FR',
  ja: 'ja_JP',
  ko: 'ko_KR',
  de: 'de_DE',
  it: 'it_IT',
  nl: 'nl_NL',
  tr: 'tr_TR',
  pl: 'pl_PL',
  id: 'id_ID',
  ru: 'ru_RU',
  fa: 'fa_IR',
  th: 'th_TH',
  vi: 'vi_VN',
  hu: 'hu_HU',
};
```

**Why `zh-Hans` and `pt-BR`:** Google treats `zh` alone as ambiguous between Simplified and Traditional, and `pt` alone as ambiguous between BR and PT. Being explicit boosts ranking in the intended market.

---

## 2. Per-page hreflang via Next.js Metadata API

This is the **primary mechanism** — Next.js 13+ App Router will emit hreflang tags into `<head>` when you set `alternates.languages` in the metadata object.

### Pattern: a single `generateMetadata` helper

Create `src/lib/seo/hreflang.ts`:

```typescript
// src/lib/seo/hreflang.ts

import { locales, hreflangMap, defaultLocale, type Locale } from '@/i18n/locales';

const SITE = 'https://kickoracle.com';

/**
 * Build the alternates.languages object that Next.js needs for hreflang.
 *
 * @param pathWithoutLocale e.g. "/teams/spain", "/bracket", or "" for root
 * @param currentLocale     the locale being rendered (used for og:url canonical)
 */
export function buildAlternates(pathWithoutLocale: string, currentLocale: Locale) {
  const path = pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`;
  const cleanPath = path === '/' ? '' : path;

  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[hreflangMap[locale]] = `${SITE}/${locale}${cleanPath}`;
  }
  // x-default points to English (or your most-international variant)
  languages['x-default'] = `${SITE}/${defaultLocale}${cleanPath}`;

  return {
    canonical: `${SITE}/${currentLocale}${cleanPath}`,
    languages,
  };
}
```

### Use in any page

`src/app/[locale]/teams/[country]/page.tsx`:

```typescript
import { buildAlternates } from '@/lib/seo/hreflang';
import { ogLocaleMap, type Locale } from '@/i18n/locales';
import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale; country: string };
}): Promise<Metadata> {
  const { locale, country } = params;
  // ... fetch team data ...

  return {
    title: `${team.name} World Cup 2026 Prediction & Squad Analysis | KickOracle`,
    description: team.metaDescription,
    alternates: buildAlternates(`/teams/${country}`, locale),
    openGraph: {
      title: `${team.name} — World Cup 2026 AI Analysis`,
      description: team.ogDescription,
      url: `https://kickoracle.com/${locale}/teams/${country}`,
      siteName: 'KickOracle',
      locale: ogLocaleMap[locale],           // ← fixes the og:locale inconsistency too
      type: 'article',
    },
    // ...
  };
}
```

**What this produces in the rendered HTML:**

```html
<link rel="canonical" href="https://kickoracle.com/en/teams/spain" />
<link rel="alternate" hreflang="en" href="https://kickoracle.com/en/teams/spain" />
<link rel="alternate" hreflang="es" href="https://kickoracle.com/es/teams/spain" />
<link rel="alternate" hreflang="zh-Hans" href="https://kickoracle.com/zh/teams/spain" />
<link rel="alternate" hreflang="pt-BR" href="https://kickoracle.com/pt/teams/spain" />
<link rel="alternate" hreflang="ar" href="https://kickoracle.com/ar/teams/spain" />
<link rel="alternate" hreflang="fr" href="https://kickoracle.com/fr/teams/spain" />
<link rel="alternate" hreflang="ja" href="https://kickoracle.com/ja/teams/spain" />
<link rel="alternate" hreflang="ko" href="https://kickoracle.com/ko/teams/spain" />
<link rel="alternate" hreflang="de" href="https://kickoracle.com/de/teams/spain" />
<link rel="alternate" hreflang="it" href="https://kickoracle.com/it/teams/spain" />
<link rel="alternate" hreflang="nl" href="https://kickoracle.com/nl/teams/spain" />
<link rel="alternate" hreflang="tr" href="https://kickoracle.com/tr/teams/spain" />
<link rel="alternate" hreflang="pl" href="https://kickoracle.com/pl/teams/spain" />
<link rel="alternate" hreflang="id" href="https://kickoracle.com/id/teams/spain" />
<link rel="alternate" hreflang="ru" href="https://kickoracle.com/ru/teams/spain" />
<link rel="alternate" hreflang="fa" href="https://kickoracle.com/fa/teams/spain" />
<link rel="alternate" hreflang="th" href="https://kickoracle.com/th/teams/spain" />
<link rel="alternate" hreflang="vi" href="https://kickoracle.com/vi/teams/spain" />
<link rel="alternate" hreflang="hu" href="https://kickoracle.com/hu/teams/spain" />
<link rel="alternate" hreflang="x-default" href="https://kickoracle.com/en/teams/spain" />
```

**20 hreflang links total** (19 langs + x-default). That's the post-fix target the verify command in SEO-01 checks for.

### Use in the root layout (catch-all for pages without their own generateMetadata)

`src/app/[locale]/layout.tsx`:

```typescript
import { buildAlternates } from '@/lib/seo/hreflang';
import type { Metadata } from 'next';
import type { Locale } from '@/i18n/locales';

export async function generateMetadata({
  params,
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  return {
    metadataBase: new URL('https://kickoracle.com'),
    alternates: buildAlternates('', params.locale),
    // ...other root metadata
  };
}
```

This makes every page inherit hreflang for the root path; per-page `generateMetadata` overrides with the specific path.

---

## 3. Apply across the page tree

Every dynamic route needs `generateMetadata` calling `buildAlternates`. Here's the full list to update for KickOracle:

| Route | Path pattern passed to buildAlternates |
|---|---|
| `app/[locale]/page.tsx` | `''` |
| `app/[locale]/predictions/page.tsx` | `'/predictions'` |
| `app/[locale]/teams/page.tsx` | `'/teams'` |
| `app/[locale]/teams/[country]/page.tsx` | `` `/teams/${country}` `` |
| `app/[locale]/teams/[country]/players/[player]/page.tsx` | `` `/teams/${country}/players/${player}` `` |
| `app/[locale]/groups/[group]/page.tsx` | `` `/groups/${group}` `` |
| `app/[locale]/power-rankings/page.tsx` | `'/power-rankings'` |
| `app/[locale]/bracket/page.tsx` | `'/bracket'` |
| `app/[locale]/pricing/page.tsx` | `'/pricing'` |
| `app/[locale]/matches/page.tsx` | `'/matches'` |
| `app/[locale]/matches/[matchId]/page.tsx` | `` `/matches/${matchId}` `` |
| `app/[locale]/cities/page.tsx` | `'/cities'` |
| `app/[locale]/cities/[city]/page.tsx` | `` `/cities/${city}` `` |
| `app/[locale]/compare/page.tsx` | `'/compare'` |
| `app/[locale]/compare/[a]-vs-[b]/page.tsx` | `` `/compare/${a}-vs-${b}` `` |
| `app/[locale]/lingo/players/[player]/page.tsx` | `` `/lingo/players/${player}` `` |
| `app/[locale]/methodology/page.tsx` | `'/methodology'` |
| `app/[locale]/blog/page.tsx` | `'/blog'` |
| `app/[locale]/blog/[slug]/page.tsx` | `` `/blog/${slug}` `` |
| `app/[locale]/daily-briefing/page.tsx` | `'/daily-briefing'` |
| `app/[locale]/schedule/page.tsx` | `'/schedule'` |
| `app/[locale]/countdown/page.tsx` | `'/countdown'` |
| `app/[locale]/stickers/page.tsx` | `'/stickers'` |
| `app/[locale]/gear/page.tsx` | `'/gear'` |
| `app/[locale]/travel/page.tsx` | `'/travel'` |
| `app/[locale]/travel/visa/page.tsx` | `'/travel/visa'` |
| `app/[locale]/travel/budget-calculator/page.tsx` | `'/travel/budget-calculator'` |
| `app/[locale]/developers/page.tsx` | `'/developers'` |
| `app/[locale]/predict/page.tsx` | `'/predict'` |
| `app/[locale]/simulator/page.tsx` | `'/simulator'` |
| `app/[locale]/scout/page.tsx` | `'/scout'` (new — dual-funnel) |
| `app/[locale]/scout/roi/page.tsx` | `'/scout/roi'` (new — dual-funnel) |
| `app/[locale]/scout/methodology-pro/page.tsx` | `'/scout/methodology-pro'` (new — dual-funnel) |

If you have an `_app.tsx` or shared layout that wraps everything, you can add `buildAlternates('', locale)` to it as a fallback, but per-page is more correct.

---

## 4. Sitemap.xml — hreflang at the URL level

The Metadata API handles the `<head>` tags. Your `sitemap.xml` should also include hreflang annotations per URL for redundancy — Google reads them from both places.

If you're using Next.js's built-in `app/sitemap.ts`:

```typescript
// src/app/sitemap.ts

import type { MetadataRoute } from 'next';
import { locales, hreflangMap, defaultLocale } from '@/i18n/locales';
import { getAllTeams } from '@/lib/data/teams';
import { getAllCities } from '@/lib/data/cities';
import { getAllPlayers } from '@/lib/data/players';
// ... other data fetchers

const SITE = 'https://kickoracle.com';

function localizedEntries(pathWithoutLocale: string, priority = 0.7): MetadataRoute.Sitemap {
  const cleanPath = pathWithoutLocale === '/' ? '' : pathWithoutLocale;

  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[hreflangMap[locale]] = `${SITE}/${locale}${cleanPath}`;
  }
  languages['x-default'] = `${SITE}/${defaultLocale}${cleanPath}`;

  // One entry per locale; alternates is the same languages map for each
  return locales.map((locale) => ({
    url: `${SITE}/${locale}${cleanPath}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    '/',
    '/predictions',
    '/teams',
    '/power-rankings',
    '/bracket',
    '/pricing',
    '/matches',
    '/cities',
    '/compare',
    '/methodology',
    '/blog',
    '/daily-briefing',
    '/schedule',
    '/countdown',
    '/travel',
    '/travel/visa',
    '/travel/budget-calculator',
    '/scout',
    '/scout/roi',
    '/scout/methodology-pro',
  ];

  const teams = await getAllTeams();
  const cities = await getAllCities();
  const players = await getAllPlayers();
  // ... etc

  return [
    ...staticPaths.flatMap((p) => localizedEntries(p, 0.8)),
    ...teams.flatMap((t) => localizedEntries(`/teams/${t.slug}`, 0.9)),
    ...cities.flatMap((c) => localizedEntries(`/cities/${c.slug}`, 0.7)),
    ...players.flatMap((p) => localizedEntries(`/lingo/players/${p.slug}`, 0.5)),
    // ... add /groups/[a-l], /matches/[matchId], /compare/[a-vs-b], etc.
  ];
}
```

**Size warning:** with 19 languages × (48 teams + 600 players + 16 cities + 12 groups + ~100 matches + ~200 compare pairs + ~30 static pages), you're at roughly **20,000 URLs**. Sitemap.xml supports up to 50,000 URLs, so you're under the limit. If you cross it, split into a sitemap index — Next.js supports this via `generateSitemaps` in the same `sitemap.ts`.

**Verify command:**

```bash
curl -s https://kickoracle.com/sitemap.xml | grep -c 'xhtml:link'
# Expected: number = (URL count) × 20 (19 hreflang + x-default per URL)
# For ~20k URLs that's ~400k <xhtml:link> tags — large file, hence the index split if needed
```

---

## 5. `next-intl` middleware sanity check

If you're using `next-intl`, make sure the middleware doesn't strip the locale prefix incorrectly:

```typescript
// src/middleware.ts
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from '@/i18n/locales';

export default createMiddleware({
  locales,
  defaultLocale,
  // localePrefix: 'always' means EVERY URL has a locale prefix — required for hreflang to work cleanly
  localePrefix: 'always',
});

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
```

**Critical:** `localePrefix: 'always'` is the right setting for KickOracle. The alternative (`'as-needed'`) means the default locale (English) has no prefix, which breaks the hreflang ↔ URL mapping. Your current URLs already include `/en/`, so you're on `'always'`. Keep it that way.

---

## 6. Common gotchas

### Gotcha 1 — `x-default` must point to a real page
`x-default` is a fallback for users whose language isn't covered. Point it at the English version. Do NOT point it at the language-selector landing or homepage root (which redirects to `/en` anyway). Just `https://kickoracle.com/en${path}`.

### Gotcha 2 — Reciprocity
Every page in the hreflang cluster must reference every other page in the cluster, including itself. Google calls this "reciprocity." If `/en/teams/spain` lists `/es/teams/spain` as the Spanish alternate, then `/es/teams/spain` must list `/en/teams/spain` as the English alternate. The `buildAlternates` helper above does this automatically — but if you add a new locale, you must add it to the `locales` array, not just hardcode it on one page.

### Gotcha 3 — Country code vs language code
`hreflang="en"` targets English speakers globally. `hreflang="en-US"` targets English speakers in the US specifically. For KickOracle, the goal is global reach per language, so use bare language codes (`en`, `es`, `fr`, `de`). Two exceptions:
- `zh-Hans` (Simplified) vs `zh-Hant` (Traditional) — these are different writing systems, must be explicit
- `pt-BR` (Brazil) vs `pt-PT` (Portugal) — different markets, KickOracle's translation is Brazil-Portuguese-leaning so `pt-BR`

### Gotcha 4 — Don't include unsupported locales in the hreflang map
If you don't actually have a Greek page, don't claim `hreflang="el"`. Google penalizes broken hreflang references harder than missing ones. The `locales` array is the single source of truth — only add to it when the locale page actually exists.

### Gotcha 5 — RTL languages (Arabic, Persian)
Add `dir="rtl"` on the `<html>` tag for `/ar/` and `/fa/` paths. This is a UX thing, not an SEO thing — but if you forget, the layout breaks and users bounce, which Google reads as a quality signal. In `app/[locale]/layout.tsx`:

```typescript
const RTL_LOCALES = new Set<Locale>(['ar', 'fa']);

export default function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: Locale } }) {
  return (
    <html lang={params.locale} dir={RTL_LOCALES.has(params.locale) ? 'rtl' : 'ltr'}>
      <body>{children}</body>
    </html>
  );
}
```

### Gotcha 6 — Search Console properties
Submit ONE property for the root domain (`kickoracle.com`), not 19 separate properties. The hreflang report in Search Console → Legacy tools → International Targeting (or the newer "International Targeting" report) will show all 19 language variants under one property.

---

## 7. Verification — three layers

### Layer 1: HTML output (immediate, automatable)

```bash
# Run after deploying the changes
PAGES=(
  "https://kickoracle.com/en"
  "https://kickoracle.com/en/teams/spain"
  "https://kickoracle.com/zh/teams/spain"
  "https://kickoracle.com/es/predictions"
  "https://kickoracle.com/ar/bracket"
)

for url in "${PAGES[@]}"; do
  count=$(curl -s "$url" | grep -c 'rel="alternate" hreflang')
  echo "$url: $count hreflang links (expected 20)"
done
```

### Layer 2: Google Rich Results Test + URL Inspection

For each language version of a few sample pages:
- [https://search.google.com/test/rich-results](https://search.google.com/test/rich-results)
- Paste each URL; check the "Indexed languages" or "Alternates" report

### Layer 3: Google Search Console (1–2 weeks after deploy)

1. Search Console → Indexing → Pages — confirm all 19-language variants are indexed
2. Search Console → Legacy tools → International Targeting — should show "No errors"
3. Search Console → Performance — filter by "Country" and check that traffic distributes across markets (e.g., Mexico traffic now appears on `/es/...` URLs, not just `/en/...`)

If after 2 weeks Search Console still flags hreflang errors:
- Check that the **canonical URL** in each page points to itself, not to the English variant. (A common bug: copying canonical from English template into all locales.)
- Check that the **redirect chain** isn't stripping locale (e.g., `kickoracle.com/teams/spain` should 301 to `kickoracle.com/en/teams/spain`, not return 200 with English content).

---

## 8. Pre-deploy checklist

- [ ] `src/i18n/locales.ts` exports all 19 locales + hreflangMap + ogLocaleMap
- [ ] `src/lib/seo/hreflang.ts` exports `buildAlternates`
- [ ] Every `generateMetadata` across the route tree calls `buildAlternates(path, locale)`
- [ ] Root `[locale]/layout.tsx` provides fallback metadata
- [ ] `src/app/sitemap.ts` emits hreflang alternates per URL
- [ ] Middleware `localePrefix: 'always'`
- [ ] RTL layout for `ar` and `fa`
- [ ] After deploy: run Layer 1 verification command
- [ ] Submit fresh sitemap to Search Console
- [ ] Add a one-line comment in `locales.ts` reminding future-you: "if you add a locale, add the page first, then update this array"

---

## 9. Estimated impact

- **Pre-fix:** all 19 language pages compete with each other in Google's view; Google picks one (probably English) to rank globally. Non-English pages get 5–15% of the organic traffic they could be getting.
- **Post-fix (1–4 weeks for Google to recrawl + reprocess):** each language version ranks in its target market. Spanish pages in Mexico/Spain, Chinese in Mainland China (note: Baidu doesn't use hreflang, separate effort), Portuguese in Brazil, etc.
- **Compounding effect:** every PSEO page you ship goes from "1 ranking page" to "19 ranking pages," because the hreflang infrastructure makes the multilingual surface real to Google. This is the highest-ROI single SEO fix in the audit, by an order of magnitude.

---

## 10. If you're NOT on next-intl

The pattern is the same. The implementation depends on the library:

- **next-i18next (pages router):** use `next-seo` to inject hreflang via `<NextSeo languageAlternates={[...]} />` in each page
- **react-intl with custom routing:** manual `<Head>` block with `<link>` tags
- **Custom i18n:** same `buildAlternates` helper, inject into `_document.tsx` or each page's head

The 19-language data structure (`locales.ts`) and the `hreflangMap` / `ogLocaleMap` distinctions are the same regardless of library. If you tell me which library you're actually on, I can write the exact code for that stack.
