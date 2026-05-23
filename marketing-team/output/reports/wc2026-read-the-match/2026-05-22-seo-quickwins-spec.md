# P0-11 · SEO Quick-Wins Fix Spec

**Owner:** `@campaign-strategist` (KickOracle marketing team)
**Dispatched:** 2026-05-22 — 20 days to kickoff (Jun 11)
**Target ship window:** Day 1 (must-ship), Day 2–3 (amplification), Day 4–7 (nice-to-have)
**Source audits cited inline:**
- `docs/marketing/schema-audit.md` (read-only, in parent repo)
- `docs/marketing/internal-linking.md`
- `marketing plan/kickoracle-seo-quickwins-tasks.md`
- `marketing plan/kickoracle-sprint-agent-tasks.md`
- Source inspection of `src/lib/og-utils.ts`, `src/lib/sitemap-utils.ts`, `src/components/layout/Breadcrumbs.tsx`, the 86 `buildOGMeta` call sites under `src/app/[locale]/`

## TL;DR — what changed since the audit was written

The audit doc is stale on three items the campaign board calls out as P0:

1. **Localized sitemap** — already shipped. `src/lib/sitemap-utils.ts:454` emits 19 locales × ~2.5K paths with `xhtml:link` alternates. **No fix needed.** Acceptance check below.
2. **OG locale bug** — partially shipped. The `OG_LOCALES` map exists at `src/lib/og-utils.ts:11` and `buildOGMeta` correctly maps locale → OG code at line 60. But **at least 22 call sites still don't pass `locale`** to `buildOGMeta`, defaulting to `en_US` for every language. This is the remaining bug.
3. **`SoftwareApplication` schema** — homepage already has it (`src/app/[locale]/page.tsx:65`). **It is NOT on the bracket page**, which is the page the campaign board specifically called out. Bracket page currently emits `CollectionPage`. That is the actual P0.

`BreadcrumbList` schema is rendered on 42 pages (`grep` confirms). Visible `<Breadcrumbs />` UI is rendered on only 4 detail pages. Google flags "schema-content mismatch" on the other 38. That is the larger breadcrumb fix.

---

## P0 — ship today / tomorrow (clears the campaign board)

### P0-A · `SoftwareApplication` schema on `/bracket` (the bracket builder)

**Issue.** The campaign board P0-11 explicitly calls out "SoftwareApplication schema for the bracket builder." Today `/bracket` ships `CollectionPage` only. The bracket builder IS the SoftwareApplication on this domain — it is the free interactive web app at the top of the funnel.

**Where.** `src/app/[locale]/bracket/page.tsx:364` (the `jsonLd` object). Helper already exists at `src/lib/og-utils.ts:130` — currently only called on the homepage.

**Evidence.** `schema-audit.md` §2.3 names `SoftwareApplication` as "the AI-Overview leverage" play. `seo-quickwins-tasks.md` SEO-11 lists `/bracket` under fixture-card schema gap. Bracket builder is the "WIN THIS" funnel in `brand-context/competitors.md` content-gap table. The page is the highest-intent acquisition surface pre-kickoff.

**Fix spec.** Replace lines 364–375 of `src/app/[locale]/bracket/page.tsx`:

```tsx
import {
  breadcrumbJsonLd,
  jsonLdGraph,
  softwareApplicationJsonLd,
  itemListJsonLd,
  canonicalForLocale,
} from '@/lib/og-utils'

// inside BracketPage, after the existing `t` lookup:
const bracketSoftwareApp = {
  ...softwareApplicationJsonLd(),
  // Override the homepage defaults so this block describes the BRACKET BUILDER
  // specifically — Google treats each SoftwareApplication block as its own entity.
  '@type': 'SoftwareApplication',
  name: 'KickOracle World Cup 2026 Bracket Predictor',
  applicationCategory: 'GameApplication',
  applicationSubCategory: 'SportsApplication',
  url: canonicalForLocale(locale, '/bracket'),
  description:
    "Build your World Cup 2026 bracket with AI-powered probabilities for all 48 teams and 104 matches. Compare your picks against the Oracle's model.",
  featureList: [
    'All 104 matches Round of 32 → Final',
    'Probability for every fork in the bracket',
    'Compare your bracket vs. the model',
    '19 languages, 16 host cities, 48 teams',
  ],
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  // No aggregateRating — wait until we have real, on-page ratings.
}

const bracketCollectionPage = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'FIFA World Cup 2026 — Complete Knockout Bracket',
  description:
    'All 32 knockout-stage matches from Round of 32 through the Final at MetLife Stadium.',
  numberOfItems: KNOCKOUT_FIXTURES.length,
}

const bracketBreadcrumbs = breadcrumbJsonLd([
  { name: 'Home', url: canonicalForLocale(locale, '/') },
  { name: 'Bracket Predictor', url: canonicalForLocale(locale, '/bracket') },
])

return (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(
          jsonLdGraph([bracketSoftwareApp, bracketCollectionPage, bracketBreadcrumbs])
        ),
      }}
    />
    {/* …rest of page */}
  </>
)
```

**Acceptance.**
- `curl -s https://kickoracle.com/en/bracket | grep -c '"@type":"SoftwareApplication"'` returns `1`.
- Google Rich Results Test on `/en/bracket` reports "SoftwareApplication" eligible, no errors.
- Schema.org validator returns no errors on the `@graph` block.
- The string `World Cup 2026 Bracket Predictor` appears in the rendered HTML (paired with the SEO-05 H1 change below — required for schema-content match).

**Effort.** 0.5d (code + RRT validation + deploy).

---

### P0-B · OG `locale` parameter — backfill the 22 call sites still hardcoded to en_US

**Issue.** `OG_LOCALES` map at `src/lib/og-utils.ts:11` is correct and `buildOGMeta` reads `meta.locale` at line 60. But 22 of the 86 call sites under `src/app/[locale]/` invoke `buildOGMeta({ title, description, url, ... })` without passing `locale`, so the helper falls back to `en_US` regardless of the route's actual language. Facebook, LinkedIn, X, and any other OG consumer see every non-English page as English.

**Where.** The `buildOGMeta` call sites that don't reference `locale`. Confirmed via grep on the parent repo:

```
src/app/[locale]/blog/[slug]/page.tsx              (line 26)
src/app/[locale]/gear/jerseys/[team]/page.tsx      (line 426)
src/app/[locale]/about/page.tsx                    (line 28)
src/app/[locale]/quiz/page.tsx                     (line 17)
src/app/[locale]/groups/page.tsx                   (line 24)
src/app/[locale]/subscribe/page.tsx
src/app/[locale]/cities/page.tsx                   (line 41 — `locale` is in scope, just not passed)
src/app/[locale]/accuracy/page.tsx                 (line 51)
src/app/[locale]/simulator/page.tsx
src/app/[locale]/teams/qualified/page.tsx
src/app/[locale]/volunteer/page.tsx
src/app/[locale]/teams/[slug]/players/[playerSlug]/page.tsx
src/app/[locale]/play/pk-battle/page.tsx
src/app/[locale]/travel/tickets/page.tsx
src/app/[locale]/stadiums/[stadium]/page.tsx
src/app/[locale]/bracket/page.tsx                  (already passes locale — re-verify with P0-A diff above)
src/app/[locale]/predictions/page.tsx
src/app/[locale]/teams/[slug]/page.tsx
src/app/[locale]/world-cup-2026/[...slug]/page.tsx
src/app/[locale]/travel/page.tsx
src/app/[locale]/upcoming/page.tsx
src/app/[locale]/share/page.tsx
src/app/[locale]/fan-card/page.tsx
src/app/[locale]/play/quiz/page.tsx
src/app/[locale]/travel/visa/page.tsx
src/app/[locale]/pricing/page.tsx
```

**Evidence.** `schema-audit.md` §2.1, `seo-quickwins-tasks.md` SEO-06. Bug is real but the cause is wrong in the audit — the helper supports `locale`, the **call sites** are stale. Verified by grep on every `buildOGMeta({` block.

**Fix spec.** In every call site above, ensure `locale` is destructured from `params` in `generateMetadata` and passed:

```tsx
// Pattern (already correct in homepage / schedule / bracket / players / cities/[city]):
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  // …
  return {
    title,
    description,
    alternates: buildAlternates(locale, '/your-path'),
    ...buildOGMeta({
      title,
      description,
      url: canonicalForLocale(locale, '/your-path'),
      locale,  // ← THIS LINE is what's missing on the 22 sites above
    }),
  }
}
```

Plus a **lint rule** to prevent regression (this is what makes the fix durable):

```ts
// scripts/lint/check-og-locale.ts
// Or inline in eslint-plugin-local — pattern asserts every buildOGMeta() arg
// object includes a `locale:` key when the file lives under [locale]/.
```

For now ship a one-off CI grep that fails the build on the regression:

```bash
# scripts/check-og-locale.sh
#!/bin/bash
set -e
missing=$(grep -rL "locale," src/app/\[locale\]/**/page.tsx 2>/dev/null | xargs grep -l "buildOGMeta(" 2>/dev/null || true)
if [ -n "$missing" ]; then
  echo "✗ buildOGMeta missing locale param in:"
  echo "$missing"
  exit 1
fi
echo "✓ all buildOGMeta calls under [locale]/ pass locale"
```

**Acceptance.**
- `curl -s https://kickoracle.com/zh/pricing | grep -oP 'og:locale" content="\K[^"]+'` returns `zh_CN`.
- Spot-check 5 routes × 3 non-English locales (zh, es, pt) — every one returns the correct OG locale code.
- `bash scripts/check-og-locale.sh` exits 0.
- Facebook Sharing Debugger on `/zh/teams/spain` reports `og:locale = zh_CN`.

**Effort.** 0.5d (mechanical edit + CI guard + redeploy).

---

### P0-C · Visible `<Breadcrumbs />` UI on every page that injects `BreadcrumbList` schema

**Issue.** `BreadcrumbList` JSON-LD is injected on **42 routes** today (via `breadcrumbJsonLd()` helper). Visible `<Breadcrumbs />` component renders on only **4 routes** (`cities/[city]`, `compare/[matchup]`, `teams/[slug]`, `teams/[slug]/players/[playerSlug]`). Google flags **schema-content mismatch** on the other 38: schema present, no on-page UI to back it. This downgrades rich-result eligibility and can trigger a manual structured-data warning in Search Console.

**Where.** Every page that calls `breadcrumbJsonLd()` but does not render the `<Breadcrumbs>` component. The Breadcrumbs component already exists at `src/components/layout/Breadcrumbs.tsx` and is correct — the JSON-LD inside it duplicates what the schema-only pages emit, so the fix is to **replace** the standalone `<script>` with the `<Breadcrumbs items={…}>` component on each page.

**Evidence.** `internal-linking.md` §3 (the audit explicitly calls out the mismatch and supplies the component). `schema-audit.md` §2.4. Verified by grep: 42 routes inject schema, only 4 render the component.

**Fix spec.** For each of the 38 affected routes, replace the schema-only block with the component. Example diff for `src/app/[locale]/blog/[slug]/page.tsx`:

```tsx
// BEFORE — schema only, no visible UI (schema-content mismatch)
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd([
    { name: 'Home', url: canonicalForLocale(locale, '/') },
    { name: 'Blog', url: canonicalForLocale(locale, '/blog') },
    { name: post.title, url: canonicalForLocale(locale, `/blog/${slug}`) },
  ])) }}
/>

// AFTER — visible UI + schema rendered together by the component
import Breadcrumbs from '@/components/layout/Breadcrumbs'

// inside <main>, AFTER the hero section so schema-content match is unambiguous:
<Breadcrumbs items={[
  { name: 'Home', href: '/' },
  { name: 'Blog', href: '/blog' },
  { name: post.title, href: `/blog/${slug}` },
]} />
```

Apply to (full list from grep — sequenced by traffic priority):

| Tier | Route | Crumb trail |
|---|---|---|
| 1 | `/[locale]/predictions` | Home › Predictions |
| 1 | `/[locale]/bracket` | Home › Bracket Predictor |
| 1 | `/[locale]/blog/[slug]` | Home › Blog › {post.title} |
| 1 | `/[locale]/matches/live/[matchId]` | Home › Matches › {home} vs {away} |
| 1 | `/[locale]/cities/[city]/{schedule,tickets,hotels,costs,transport,food,stadium}` | Home › Cities › {city} › {sub} |
| 1 | `/[locale]/groups/[group]` | Home › Tournament › Group {X} |
| 2 | `/[locale]/players/[player]`, `/[locale]/players/is-playing/[slug]` | Home › Players › {name} |
| 2 | `/[locale]/gear/jerseys/[team]`, `/[locale]/gear/ball/history/[year]` | Home › Gear › {section} › {item} |
| 2 | `/[locale]/cities/from/[country]`, `/[locale]/travel/from/[country]` | Home › Travel › From {country} |
| 2 | `/[locale]/lingo/{countries,players,terms}/[slug]` | Home › Lingo › {section} › {item} |
| 2 | `/[locale]/daily-briefing`, `/[locale]/accuracy`, `/[locale]/schedule`, `/[locale]/about`, `/[locale]/quiz`, `/[locale]/subscribe`, `/[locale]/volunteer` | Home › {Page} |

**Acceptance.**
- Every page that emits `BreadcrumbList` schema also renders a visible `<nav aria-label="Breadcrumb">` element. Verify with: `for path in /en/blog/foo /en/bracket /en/predictions; do curl -s "https://kickoracle.com$path" | grep -c 'aria-label="Breadcrumb"'; done` — expect `1` on each.
- Rich Results Test on 3 sampled pages shows "Breadcrumbs" eligible, no warnings.
- Search Console → Enhancements → Breadcrumbs report shows zero errors 7 days post-deploy.

**Effort.** 1d (mechanical sweep across 38 files; the component already exists).

---

### P0-D · `/bracket` H1 + title rewrite (SEO-05 from quickwins catalog)

**Issue.** Current `<title>` and `<h1>` on `/bracket` don't target the keyword the campaign needs to win — `world cup 2026 bracket predictor`. Bracket26 and FIFASchedule own that SERP today, per `competitors.md`. The bracket builder is the **OWN/WIN** play in our content-gap matrix.

**Where.** `src/app/[locale]/bracket/page.tsx:22` (title) and the H1 inside `messages/en.json → bracketPage.heading`. Plus the description meta on line 23.

**Evidence.** `seo-quickwins-tasks.md` SEO-05. `competitors.md` content-gap table: "Bracket builder + leaderboard | WIN THIS." `kickoracle-seo-quickwins-tasks.md` SEO-05 supplies the exact strings.

**Fix spec.** Update locale string files (`messages/en.json` etc.) plus the metadata generator:

```ts
// src/app/[locale]/bracket/page.tsx — generateMetadata return
return {
  title: 'World Cup 2026 Bracket Predictor — AI Picks for All 104 Matches | KickOracle',
  description:
    "Build your World Cup 2026 bracket with AI-powered probabilities for all 48 teams and 104 matches. From the Round of 32 to the final at MetLife Stadium on July 19, KickOracle's model shows you every fork — and what to do at each one.",
  keywords:
    'world cup 2026 bracket predictor, world cup 2026 bracket, world cup 2026 simulator, world cup 2026 knockout, AI bracket predictor',
  alternates: buildAlternates(locale, '/bracket'),
  ...buildOGMeta({
    title: 'World Cup 2026 Bracket Predictor — AI Picks for All 104 Matches',
    description: '…same as above…',
    url: canonicalForLocale(locale, '/bracket'),
    locale,
  }),
}
```

Locale string changes (`messages/en.json` — the marketing team can hand the EN strings to engineering; do not write to the parent repo):

```json
{
  "bracketPage": {
    "heading": "World Cup 2026",
    "knockoutBracket": "Bracket Predictor",
    "description": "Build your World Cup 2026 bracket with AI-powered probabilities for all 48 teams and 104 matches.",
    "intro": "From the Round of 32 to the final at MetLife Stadium on July 19, KickOracle's model assigns a probability to every possible path through the bracket. Lock your picks. Compare yourself to the Oracle. The argument over a beer afterwards is the point."
  }
}
```

(Plus an `intro` block of 200–300 words rendered above the bracket SVG — the SEO-05 acceptance — drafted separately by `@content-creator` and shipped in `output/content/wc2026-read-the-match/2026-05-22-bracket-intro-copy.md` as a follow-up.)

**Acceptance.**
- `curl -s https://kickoracle.com/en/bracket | grep -oP '<title>\K[^<]+'` returns the exact string above.
- `curl -s https://kickoracle.com/en/bracket | grep -oP '<h1[^>]*>\K[^<]+' | head -1` contains `Bracket Predictor`.
- Description meta is 130–170 chars.
- Intro paragraph above bracket SVG is 200–300 words and contains "Read the match before it happens" as the tagline anchor.

**Effort.** 0.5d (split: 0.5d engineering for metadata + render slot; the intro copy is a follow-on content-creator task that does not block ship).

---

## P1 — amplification (Day 2–3, ship in the same sprint window)

### P1-A · `SportsEvent` schema on `/matches/live/[matchId]` is already shipped — extend to `/compare/[matchup]`

**Issue.** `sportsEventJsonLd()` helper exists and is rendered on `matches/live/[matchId]/page.tsx:101`. It is NOT rendered on `/compare/[matchup]`, which is the keyword-rich URL pattern (`spain-vs-brazil`, ~1,128 variations) most likely to win head-to-head search intent.

**Where.** `src/app/[locale]/compare/[matchup]/page.tsx` — add the schema block, gated on whether the comparison has a scheduled fixture.

**Evidence.** `schema-audit.md` §3.1 lists `SportsEvent` on `/compare/[matchup]` as a P1. The helper signature already supports it.

**Fix spec.**

```tsx
// src/app/[locale]/compare/[matchup]/page.tsx
import { sportsEventJsonLd, jsonLdGraph, breadcrumbJsonLd, canonicalForLocale } from '@/lib/og-utils'

// Inside the page body, after resolving home/away/fixture:
const blocks: Record<string, unknown>[] = [
  breadcrumbJsonLd([
    { name: 'Home', url: canonicalForLocale(locale, '/') },
    { name: 'Compare', url: canonicalForLocale(locale, '/compare') },
    { name: `${home.name} vs ${away.name}`, url: canonicalForLocale(locale, `/compare/${matchup}`) },
  ]),
]

if (fixture) {
  blocks.unshift(sportsEventJsonLd({
    homeName: home.name,
    homeSlug: home.slug,
    awayName: away.name,
    awaySlug: away.slug,
    venue: fixture.venue,
    city: fixture.city,
    countryCode: fixture.countryCode,
    kickoffUtc: fixture.kickoffUtc,
    status: fixture.status,
    homeScore: fixture.homeScore,
    awayScore: fixture.awayScore,
  }))
}

return (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph(blocks)) }}
    />
    {/* …rest of page */}
  </>
)
```

**Acceptance.** Rich Results Test on `/en/compare/spain-vs-brazil` (or any scheduled matchup) reports `SportsEvent` eligible. `eventStatus` reflects fixture state.

**Effort.** 0.5d.

---

### P1-B · `TouristDestination` on `/cities/[city]` already shipped — extend with `includesAttraction` (stadiums) and `containedInPlace` (country)

**Issue.** `cities/[city]/page.tsx:346` emits `touristDestinationLd` (good — already done). But the audit's recommended shape includes `includesAttraction` arrays of `StadiumOrArena` and `containedInPlace` country — these are missing and they're the parts that drive **travel-intent rich snippets**.

**Where.** `src/app/[locale]/cities/[city]/page.tsx`. Locate the `touristDestinationLd` block and extend.

**Evidence.** `schema-audit.md` §3.3 — full shape provided. `positioning.md` §differentiator 3 — host-city travel layer is "no competitor matches this."

**Fix spec.** Extend the existing block:

```ts
const touristDestinationLd = {
  '@context': 'https://schema.org',
  '@type': 'TouristDestination',
  name: city.name,
  url: canonicalForLocale(locale, `/cities/${city.slug}`),
  description: city.description,
  geo: { '@type': 'GeoCoordinates', latitude: city.lat, longitude: city.lng },
  containedInPlace: { '@type': 'Country', name: city.country },
  touristType: 'Football fans, World Cup 2026 attendees',
  includesAttraction: city.stadiums.map((s) => ({
    '@type': 'StadiumOrArena',
    name: s.name,
    geo: { '@type': 'GeoCoordinates', latitude: s.lat, longitude: s.lng },
  })),
}
```

**Acceptance.** Rich Results Test on `/en/cities/atlanta` reports `TouristDestination` with at least one `StadiumOrArena` attraction. Schema.org validator passes.

**Effort.** 0.5d.

---

### P1-C · `Person` schema on `/teams/[slug]/players/[playerSlug]`

**Issue.** Player detail pages have visible Breadcrumbs (good) but no `Person` schema. ~1,100 player pages — entity recognition is the moat for "{player name} world cup" search queries.

**Where.** `src/app/[locale]/teams/[slug]/players/[playerSlug]/page.tsx`. Helper `personJsonLd()` already exists at `src/lib/og-utils.ts:221`.

**Evidence.** `schema-audit.md` §3.2. Helper exists but is not called on the player route (currently only used on `/players/[player]/page.tsx`).

**Fix spec.**

```tsx
import { personJsonLd, jsonLdGraph, breadcrumbJsonLd, canonicalForLocale } from '@/lib/og-utils'

// Inside the page body:
const playerLd = personJsonLd({
  name: player.name,
  jobTitle: player.position,
  description: `${player.name} — ${team.name} national team player for FIFA World Cup 2026.`,
  image: player.photoUrl,
  url: canonicalForLocale(locale, `/teams/${teamSlug}/players/${player.slug}`),
})

// Extend Person with nationality + affiliation (these aren't in the helper signature,
// so spread into the helper result):
const playerLdEnriched = {
  ...playerLd,
  nationality: { '@type': 'Country', name: team.country ?? team.name },
  affiliation: {
    '@type': 'SportsTeam',
    name: team.name,
    url: canonicalForLocale(locale, `/teams/${teamSlug}`),
  },
  ...(player.birthDate && { birthDate: player.birthDate }),
}

const breadcrumbs = breadcrumbJsonLd([
  { name: 'Home', url: canonicalForLocale(locale, '/') },
  { name: 'Teams', url: canonicalForLocale(locale, '/teams') },
  { name: team.name, url: canonicalForLocale(locale, `/teams/${teamSlug}`) },
  { name: player.name, url: canonicalForLocale(locale, `/teams/${teamSlug}/players/${player.slug}`) },
])

return (
  <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLdGraph([playerLdEnriched, breadcrumbs])),
      }}
    />
    {/* …rest of page */}
  </>
)
```

**Follow-up**: add `nationality`, `affiliation`, `birthDate` as optional fields on `PersonJsonLdInput` in `og-utils.ts` so future callers don't need to spread. Out-of-scope for P0-11 but worth noting in the engineering ticket.

**Acceptance.** Rich Results Test on 3 sampled player pages reports `Person` eligible. `affiliation.url` resolves to the team page.

**Effort.** 0.5d (the schema; +0.5d if you bake `nationality` / `affiliation` into the helper signature).

---

### P1-D · Footer row of 19 hreflang locale text-links

**Issue.** Hreflang sitemap alternates exist (`sitemap-utils.ts` line 433) but the homepage and section hubs have **no in-page text links** to each locale's homepage. Per `seo-audit` §intl-SEO, this is the cheapest international-SEO signal Google reads — a text link from `/en` → `/zh/` passes crawl signal that no `<link rel="alternate">` does.

**Where.** `src/components/layout/Footer.tsx` — add a final row above the legal column.

**Evidence.** `internal-linking.md` §8.

**Fix spec.**

```tsx
// src/components/layout/Footer.tsx — add at the bottom of the footer grid
import { SUPPORTED_LOCALES, LOCALE_CONFIGS } from '@/i18n/locales'
import { Link } from '@/i18n/navigation'

<section
  aria-label="Available languages"
  className="border-t border-white/[0.05] py-4 mt-8"
>
  <div className="max-w-[1440px] mx-auto px-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-on-surface-variant">
    {SUPPORTED_LOCALES.map((loc) => (
      <Link
        key={loc}
        href="/"
        locale={loc}
        hrefLang={LOCALE_CONFIGS[loc].hreflang}
        className="hover:text-on-surface transition-colors"
      >
        {LOCALE_CONFIGS[loc].nativeName}
      </Link>
    ))}
  </div>
</section>
```

**Acceptance.** Footer of every page shows 19 native-name locale links. `curl -s https://kickoracle.com/en | grep -c 'hrefLang='` returns ≥19. Screaming Frog crawl shows each locale homepage receives ≥1 internal link from every page.

**Effort.** 0.5d.

---

### P1-E · `Article` schema on `/daily-briefing` (currently `BlogPosting`)

**Issue.** Daily Briefing is a time-sensitive editorial product — `NewsArticle` (or `Article`) qualifies for **Top Stories**; `BlogPosting` does not. `news-sitemap.xml` already exists (`src/app/news-sitemap.xml/route.ts`) but the schema type doesn't match.

**Where.** `src/app/[locale]/blog/[slug]/page.tsx` — switch `type: 'BlogPosting'` to `type: 'NewsArticle'` when `post.contentType === 'daily-briefing'`. Helper signature already supports it (`og-utils.ts:264` — `ArticleSchemaType`).

**Evidence.** `schema-audit.md` §4 (P2 table). Listed P2 in the audit but elevated to P1 here because Daily Briefing is the **highest-LTV conversion path** (`positioning.md` §differentiator 5, 42K subs) — the Top Stories signal pays off the highest.

**Fix spec.**

```tsx
// src/app/[locale]/blog/[slug]/page.tsx — inside the page body
const schemaType: ArticleSchemaType = post.contentType === 'daily-briefing'
  ? 'NewsArticle'
  : 'BlogPosting'

const articleLd = articleJsonLd({
  headline: post.title,
  description: post.excerpt,
  url: canonicalForLocale(locale, `/blog/${slug}`),
  authorName: post.author,
  datePublished: post.publishedAt,
  dateModified: post.lastUpdated,
  image: post.heroImage,
  type: schemaType,
  keywords: post.tags?.join(', '),
  wordCount: post.wordCount,
})
```

**Acceptance.** Rich Results Test on a `daily-briefing` post reports `NewsArticle` eligible. Search Console → Top Stories report begins populating within 14 days.

**Effort.** 0.5d.

---

## P2 — nice-to-have (Day 4–7, ship if Day 1–3 wraps clean)

### P2-A · `DefinedTerm` schema on `/lingo/terms/[term]`

**Issue.** Lingo entries are dictionary entries — schema makes them eligible for the dictionary rich result, which AI Overviews cite frequently.

**Fix spec.** Per `schema-audit.md` §3.4 — copy-paste the `DefinedTerm` block there.

**Acceptance.** Rich Results Test reports `DefinedTerm` eligible on 3 sampled `/lingo/terms/[term]` pages.

**Effort.** 0.5d.

---

### P2-B · Eliminate `href="#"` placeholders on `/cities/[city]` pages (SEO-07 from quickwins catalog)

**Issue.** "Find Hotels" and "Get eSIM" CTAs on city pages link to `#`. 16 cities × 2 CTAs = 32 dead links. Affiliate revenue + crawl quality both improve when these resolve.

**Where.** `src/app/[locale]/cities/[city]/page.tsx` and the 6 sub-page variants under `cities/[city]/{hotels,tickets,…}/page.tsx`.

**Evidence.** `kickoracle-seo-quickwins-tasks.md` SEO-07.

**Fix spec.** Replace each `href="#"` with a real affiliate URL (Booking.com, Expedia, Airalo). Affiliate URLs **must** include `rel="sponsored nofollow"`. If no affiliate is available, **remove the CTA entirely** rather than leaving `#`. Provide a per-city affiliate URL table from the marketing-ops side as a follow-up.

**Acceptance.** Zero `href="#"` on any city page. All affiliate links carry `rel="sponsored nofollow"`.

**Effort.** 1d (depends on affiliate program credentials being in hand).

---

### P2-C · 19-locale linked footer + anchor-text cleanup grep

**Issue.** Generic anchors (`click here`, `read more`, `learn more`) leak link equity and don't pass keyword signal. `internal-linking.md` §6 supplies the audit script.

**Fix spec.** Run, then fix:

```bash
grep -rn 'click here\|read more\|learn more' src/app src/components | grep -v node_modules > anchor-audit.txt
```

Replace each hit with a descriptive anchor per the `internal-linking.md` §6 table.

**Acceptance.** `grep -rn 'click here\|read more\|learn more' src/app src/components | grep -v node_modules` returns zero hits.

**Effort.** 0.5d.

---

### P2-D · `HowTo` schema on bracket-builder onboarding posts

**Issue.** Tutorial-style blog posts ("How to predict World Cup matches", "How to use the bracket builder") are eligible for `HowTo` rich result — step-extraction in AI search.

**Fix spec.** Add `HowTo` JSON-LD to any blog post tagged `tutorial`. Schema.org spec defines `step` array. Out-of-scope for P0-11 — flag to `@content-creator` so any new tutorial posts ship with the schema.

**Acceptance.** Any blog post with `post.contentType === 'tutorial'` emits `HowTo` schema with at least 3 `step` entries.

**Effort.** 0.5d.

---

## P3 — confirm-and-close (no fix needed, just verify)

Items from the audit that **are already shipped** — list here so the engineer doesn't redo work:

| Item | Audit reference | Current state | Verify command |
|---|---|---|---|
| Localized sitemap (19 locales × every URL with `xhtml:link` alternates) | `schema-audit.md` §6 | `src/lib/sitemap-utils.ts:454` already does this. ~50K URLs split across `sitemaps/[id].xml` chunks of 2,500. | `curl -s https://kickoracle.com/sitemaps/0.xml \| grep -c '<xhtml:link'` returns ~50K total across chunks |
| `OG_LOCALES` map | `schema-audit.md` §2.1 | Shipped at `og-utils.ts:11`. **But:** call sites still need backfill — see P0-B above. | See P0-B |
| `SoftwareApplication` on homepage | `schema-audit.md` §2.3 | Shipped at `src/app/[locale]/page.tsx:65` via `jsonLdGraph([softwareApplicationJsonLd(), faqPageJsonLd(...)])`. | `curl -s https://kickoracle.com/en \| grep -c '"@type":"SoftwareApplication"'` returns `1` |
| `BreadcrumbList` JSON-LD helper | `schema-audit.md` §2.4 | Helper at `og-utils.ts:150`, rendered on 42 routes. **But:** visible UI missing on 38 — see P0-C. | See P0-C |
| `SportsTeam` enriched schema (athletes, FIFA + confederation, location) | `schema-audit.md` §2.2 | Shipped at `src/app/[locale]/teams/[slug]/page.tsx:96-117`. | Rich Results Test on `/en/teams/spain` → SportsTeam valid |
| `SportsEvent` on `/matches/live/[matchId]` | `schema-audit.md` §3.1 | Shipped at `src/app/[locale]/matches/live/[matchId]/page.tsx:101`. **But:** not on `/compare/[matchup]` — see P1-A. | See P1-A |
| `TouristDestination` on `/cities/[city]` | `schema-audit.md` §3.3 | Shipped — extend per P1-B. | See P1-B |
| Hreflang `<link rel="alternate">` in `<head>` | `seo-quickwins-tasks.md` SEO-01 | Shipped via `buildAlternates()` (`src/lib/seo/build-alternates.ts`). | `curl -s https://kickoracle.com/en \| grep -c 'rel="alternate" hreflang'` returns ≥20 |
| `FAQPage` schema | `seo-quickwins-tasks.md` SEO-11 | Shipped on homepage, predictions, cities, teams via `faqPageJsonLd()`. | `curl -s https://kickoracle.com/en \| grep -c '"@type":"FAQPage"'` returns ≥1 |

---

## Acceptance — master verify pass

Run this **once after all P0 fixes ship**, before declaring done. Save as `scripts/seo-verify-p0-11.sh` in marketing-team output (do not commit to parent repo):

```bash
#!/bin/bash
set -e
URLS=(
  "https://kickoracle.com/en"
  "https://kickoracle.com/zh"
  "https://kickoracle.com/es"
  "https://kickoracle.com/en/bracket"
  "https://kickoracle.com/en/predictions"
  "https://kickoracle.com/en/teams/spain"
  "https://kickoracle.com/en/cities/atlanta"
  "https://kickoracle.com/en/blog/test-post"
  "https://kickoracle.com/zh/teams/spain"
  "https://kickoracle.com/zh/pricing"
)

fail=0
for url in "${URLS[@]}"; do
  echo "==== $url ===="
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url")
  [ "$code" = "200" ] || { echo "✗ status=$code"; fail=1; }

  body=$(curl -s "$url")

  # OG locale must match path locale (P0-B)
  loc=$(echo "$url" | grep -oE '/(en|zh|es|pt|ar|fr|ja|ko|de|it|nl|tr|pl|id|ru|fa|th|vi|hu)(/|$)' | head -1 | tr -d '/')
  og=$(echo "$body" | grep -oP 'og:locale" content="\K[^"]+' | head -1)
  expected_og_map='{"en":"en_US","zh":"zh_CN","es":"es_ES","pt":"pt_BR","ar":"ar_AR","fr":"fr_FR","ja":"ja_JP","ko":"ko_KR","de":"de_DE","it":"it_IT","nl":"nl_NL","tr":"tr_TR","pl":"pl_PL","id":"id_ID","ru":"ru_RU","fa":"fa_IR","th":"th_TH","vi":"vi_VN","hu":"hu_HU"}'
  expected=$(echo "$expected_og_map" | grep -oP "\"$loc\":\"\K[^\"]+")
  [ "$og" = "$expected" ] || { echo "✗ og:locale=$og expected=$expected"; fail=1; }

  # hreflang count (P3 verify)
  hreflang=$(echo "$body" | grep -c 'rel="alternate" hreflang')
  [ "$hreflang" -ge 19 ] || { echo "✗ hreflang count=$hreflang expected ≥19"; fail=1; }

  # JSON-LD present
  jsonld=$(echo "$body" | grep -c 'application/ld+json')
  [ "$jsonld" -ge 1 ] || { echo "✗ no JSON-LD blocks"; fail=1; }

  echo "✓ status=200 og:locale=$og hreflang=$hreflang jsonld=$jsonld"
done

# P0-A — SoftwareApplication on bracket
sw=$(curl -s https://kickoracle.com/en/bracket | grep -c '"@type":"SoftwareApplication"')
[ "$sw" -ge 1 ] || { echo "✗ bracket missing SoftwareApplication"; fail=1; }

# P0-C — visible breadcrumbs on bracket
bc=$(curl -s https://kickoracle.com/en/bracket | grep -c 'aria-label="Breadcrumb"')
[ "$bc" -ge 1 ] || { echo "✗ bracket missing visible breadcrumbs"; fail=1; }

exit $fail
```

Plus Rich Results Test (manual, one-shot per pattern):
- https://search.google.com/test/rich-results?url=https://kickoracle.com/en/bracket
- https://search.google.com/test/rich-results?url=https://kickoracle.com/en/teams/spain
- https://search.google.com/test/rich-results?url=https://kickoracle.com/en/cities/atlanta
- https://search.google.com/test/rich-results?url=https://kickoracle.com/en/compare/spain-vs-brazil
- https://search.google.com/test/rich-results?url=https://kickoracle.com/en/teams/spain/players/lamine-yamal

Each one must report ≥1 eligible rich result, zero errors.

---

## Effort summary

| Tier | Item | Effort |
|---|---|---|
| P0-A | SoftwareApplication on `/bracket` | 0.5d |
| P0-B | OG locale backfill (22 call sites + CI guard) | 0.5d |
| P0-C | Visible Breadcrumbs on 38 routes | 1d |
| P0-D | Bracket title/H1/intro rewrite | 0.5d |
| **P0 total** | **Clears campaign board P0-11** | **2.5d** |
| P1-A | SportsEvent on `/compare/[matchup]` | 0.5d |
| P1-B | TouristDestination — stadiums + country | 0.5d |
| P1-C | Person schema on player pages | 0.5d |
| P1-D | 19-locale footer row | 0.5d |
| P1-E | NewsArticle on `/daily-briefing` | 0.5d |
| **P1 total** | **Amplification** | **2.5d** |
| P2-A | DefinedTerm on lingo | 0.5d |
| P2-B | Kill `href="#"` on city pages | 1d |
| P2-C | Anchor text grep + replace | 0.5d |
| P2-D | HowTo on tutorial posts | 0.5d |
| **P2 total** | **Nice-to-have** | **2.5d** |
| **All tiers** | | **7.5d engineering time** |

---

## Compliance check

- Every Chinese surface referenced in this spec (`/zh/*`) is metadata/structured data — no `博彩` risk in JSON-LD payloads.
- Bracket page intro copy (P0-D follow-up) will go through `@content-creator` and the F1 editorial QA gate before ship — that's where the `博彩` grep happens.

---

## Hand-off

This spec is engineering-ready. Each P0 has a copy-paste code block and a `curl`-able acceptance check. No further input needed from the founder to start.

The bracket intro copy (P0-D, 200–300 words) is a follow-on `@content-creator` task — flag if you want it dispatched immediately or after engineering ships the H1.
