# KickOracle — SEO Quick Wins Agent Tasks (12 items, 3-day sprint)

**Source audit:** `kickoracle-seo-audit.md`
**Window:** Day 1–3 of the 22-day pre-tournament sprint
**Format:** Each task is self-contained — Inputs / Outputs / Acceptance / Verify command — so an agent can pick up and ship without further context.

Verify commands assume macOS/Linux shell. Replace `<URL>` placeholders. For any task where you need a quick visual confirmation, run the listed `curl` plus the URL via [Google Rich Results Test](https://search.google.com/test/rich-results) and [PageSpeed Insights](https://pagespeed.web.dev/).

---

## SEO-01 · Add hreflang annotations across all 19 language versions

**Severity:** Critical · **Effort:** 2 hours · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Existing Next.js i18n config (likely `next-intl` based on URL structure `/en/`, `/es/`, etc.)
- Full list of 19 locale codes (see `kickoracle-hreflang-implementation.md`)

### Outputs
- Every page renders `<link rel="alternate" hreflang="XX" href="..." />` for all 19 languages plus `<link rel="alternate" hreflang="x-default" href="..." />`
- Sitemap.xml updated to use `<xhtml:link rel="alternate" hreflang>` annotations per URL

### Acceptance
- View source on `https://kickoracle.com/en` shows 20 hreflang links (19 langs + x-default)
- Same on `https://kickoracle.com/zh`, `https://kickoracle.com/es`, etc.
- Google Search Console → International targeting shows zero hreflang errors after recrawl

### Verify command
```bash
# Should return 20 hreflang lines per page
curl -s https://kickoracle.com/en | grep -c 'rel="alternate" hreflang'
curl -s https://kickoracle.com/zh | grep -c 'rel="alternate" hreflang'
curl -s https://kickoracle.com/en/teams/spain | grep -c 'rel="alternate" hreflang'
# Expected: 20 per call

# Show actual hreflang values
curl -s https://kickoracle.com/en | grep 'rel="alternate" hreflang'
```

### Reference
See `kickoracle-hreflang-implementation.md` for exact next-intl code patterns.

---

## SEO-02 · Ship `/methodology` page (1500 words, evergreen)

**Severity:** Critical · **Effort:** 0.5 day · **Workstream:** Content + Engineering · **Agent:** content + engineer

### Inputs
- Page copy from `kickoracle-methodology-page.md`
- Site layout component, CMS or MDX page system
- Existing FAQ schema generator (used elsewhere on site)

### Outputs
- Live page at `https://kickoracle.com/en/methodology` (and 18 language equivalents)
- FAQ JSON-LD schema injected with the 6 Q&As from the bottom of the page
- Internal links from: `/predictions` Methodology section, `/pricing` page Trust section, every team-page Hero "How calculated" tooltip
- Updates the FAQ on `/predictions` to point to `/methodology` instead of inline explanation

### Acceptance
- Page returns 200 status and renders fully
- Word count between 1400 and 1700
- Renders correctly in EN; other 18 languages may use auto-translation initially with native pass scheduled in Phase 1 (see SEO-13 strategic item)
- FAQ JSON-LD validates in [Rich Results Test](https://search.google.com/test/rich-results)
- All 3 specified internal links live

### Verify command
```bash
# Page exists and returns content
curl -sI https://kickoracle.com/en/methodology | head -1
# Expected: HTTP/2 200

# Page has substantive content (word count > 1400)
curl -s https://kickoracle.com/en/methodology | sed 's/<[^>]*>//g' | wc -w
# Expected: 1400+

# FAQ schema present
curl -s https://kickoracle.com/en/methodology | grep -c '"@type":"FAQPage"'
# Expected: 1
```

---

## SEO-03 · Reconcile Power Ranking #1 inconsistency across pages

**Severity:** Critical · **Effort:** 1 hour · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Current state: homepage shows Spain #1; /predictions and /power-rankings show Argentina #1
- Data source(s) feeding the homepage Power Rankings widget
- Cache invalidation mechanism (ISR / on-demand revalidation)

### Outputs
- Single source of truth for Power Rankings data (one query, one cache key)
- Homepage, /predictions "Top Contenders", and /power-rankings all show identical top-5 ranking
- Cache invalidation runs on each Power Rankings update (likely cron-driven or model-recalculation hook)

### Acceptance
- Three URLs show identical #1 team and identical top-5 ordering
- Refresh-and-recheck on 2-minute intervals over a 30-minute window shows no drift

### Verify command
```bash
# Pull the team-#1 string from each page and diff
homepage=$(curl -s https://kickoracle.com/en | grep -oP '01\s+\K[A-Z]+' | head -1)
predictions=$(curl -s https://kickoracle.com/en/predictions | grep -oP '1[🇦🇷🇪🇸🇫🇷]\K[A-Za-z]+' | head -1)
power=$(curl -s https://kickoracle.com/en/power-rankings | grep -oP '#1\K[A-Za-z]+' | head -1)
echo "homepage=$homepage predictions=$predictions power=$power"
# Expected: all three identical

# Or simpler: visit each page and visually verify
```

---

## SEO-04 · Fix data-zero rendering bug on team pages

**Severity:** Critical · **Effort:** 2 hours · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Bug: `/en/teams/spain` (and likely all 48) renders `0Chemistry`, `0Familiarity`, `0Stability`, `0Morale`, `#0FIFA Ranking` in metric cards while the hero claims correct values
- Likely cause: data fetched client-side after SSR; placeholder zeros in initial HTML

### Outputs
- Server-side render or Next.js `generateStaticParams` + `revalidate` makes the metrics present in initial HTML
- All 48 team pages display correct integer values on first paint

### Acceptance
- View source on `/en/teams/spain` shows `86` (Chemistry), `85` (Familiarity), `83` (Stability), `90` (Morale), `#2` (FIFA Ranking)
- Same pattern across other 47 team pages
- [Google URL Inspection tool](https://search.google.com/search-console/url-inspection) shows rendered metric values
- Mobile-friendly test passes

### Verify command
```bash
# Check Spain page for the data hydration bug
curl -s https://kickoracle.com/en/teams/spain | grep -oE '[0-9]+(Chemistry|Familiarity|Stability|Morale)' | head -4
# Expected: 86Chemistry, 85Familiarity, 83Stability, 90Morale
# Bug state: 0Chemistry, 0Familiarity, 0Stability, 0Morale

# Spot-check 5 more teams
for team in argentina france germany brazil england; do
  echo "--- $team ---"
  curl -s "https://kickoracle.com/en/teams/$team" | grep -oE '[0-9]+(Chemistry|Familiarity|Stability|Morale)' | head -4
done
```

---

## SEO-05 · Rewrite `/bracket` title and H1 to capture "bracket predictor" keyword

**Severity:** High · **Effort:** 30 min · **Workstream:** Content · **Agent:** content

### Inputs
- Current title: `World Cup 2026 Bracket | KickOracle`
- Current H1: `World Cup 2026 BracketKnockout Bracket` (with missing space and redundant word)
- Target keyword: `world cup 2026 bracket predictor` (high commercial intent, currently lost to FIFASchedule and Bracket2026)

### Outputs
- New `<title>`: `World Cup 2026 Bracket Predictor — AI Picks for All 104 Matches | KickOracle`
- New `<meta name="description">`: `Build your World Cup 2026 bracket with AI-powered probabilities for all 48 teams and 104 matches. From the Round of 32 to the final at MetLife Stadium on July 19, KickOracle's model shows you every fork — and what to do at each one.`
- New H1: `World Cup 2026 Bracket Predictor`
- New H2: `Knockout bracket — all 32 routes to the final`
- Add 250-word intro paragraph above the bracket visualization explaining how to read it + Oracle's methodology summary + CTA to Tournament Pass

### Acceptance
- Title tag is exactly the new string
- H1 is unique on the page and includes "Bracket Predictor"
- Intro paragraph is between 200 and 300 words
- CTA to `/pricing` is visible above the bracket

### Verify command
```bash
curl -s https://kickoracle.com/en/bracket | grep -oP '<title>\K[^<]+'
# Expected: World Cup 2026 Bracket Predictor — AI Picks for All 104 Matches | KickOracle

curl -s https://kickoracle.com/en/bracket | grep -oP '<h1[^>]*>\K[^<]+'
# Expected: World Cup 2026 Bracket Predictor (no concatenation bug)

# Description tag check
curl -s https://kickoracle.com/en/bracket | grep -oP 'name="description" content="\K[^"]+' | wc -c
# Expected: between 130 and 170 characters
```

---

## SEO-06 · Fix `og:url` bug on `/en/teams`

**Severity:** Medium · **Effort:** 15 min · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Current bug: `<meta property="og:url" content="https://kickoracle.com/en">` on the `/en/teams` page (should point to `/en/teams`)
- Likely cause: hardcoded site URL in layout instead of dynamic page URL

### Outputs
- Each page's `og:url` matches its canonical URL exactly
- `og:locale` consistently set to `en_US` (not bare `en`) on EN pages; `es_ES`, `zh_CN`, etc. for other languages

### Acceptance
- `og:url` and canonical are identical on every page
- `og:locale` uses correct 5-character codes

### Verify command
```bash
# Check og:url matches canonical
for path in / /en/teams /en/teams/spain /en/predictions /en/bracket /en/power-rankings /en/pricing; do
  url="https://kickoracle.com$path"
  echo "--- $path ---"
  canonical=$(curl -s "$url" | grep -oP 'rel="canonical" href="\K[^"]+')
  ogurl=$(curl -s "$url" | grep -oP 'property="og:url" content="\K[^"]+')
  echo "canonical: $canonical"
  echo "og:url:    $ogurl"
  [ "$canonical" = "$ogurl" ] && echo "✓ match" || echo "✗ mismatch"
done
```

---

## SEO-07 · Replace `#` placeholder links on /cities pages with real destinations

**Severity:** High · **Effort:** 1 hour · **Workstream:** Content + Engineering · **Agent:** content + engineer

### Inputs
- Bug example: `/en/cities/atlanta` has "Find Hotels" and "Get eSIM" CTAs linking to `#`
- Probably the same on all 16 city pages
- Affiliate program credentials (Booking.com, Expedia, Airalo for eSIM)

### Outputs
- Each `#` link wired to a real affiliate URL (preferred) or removed if no affiliate
- All affiliate links include rel="sponsored nofollow" to comply with Google guidelines

### Acceptance
- Zero `href="#"` instances on any city page
- All affiliate links carry proper rel attributes

### Verify command
```bash
# Find # placeholder links across all city pages
for city in atlanta new-york dallas miami los-angeles houston seattle philadelphia kansas-city san-francisco boston mexico-city monterrey guadalajara toronto vancouver; do
  count=$(curl -s "https://kickoracle.com/en/cities/$city" | grep -cE 'href="#"')
  echo "$city: $count placeholder links"
done
# Expected: all zeros after fix
```

---

## SEO-08 · Fix homepage image alt-text to match displayed match teams

**Severity:** Medium · **Effort:** 1 hour · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Bug: hero images alt-tagged `Brazil player in attacking action` and `Argentina player in attacking action` while the predicted match is MEX vs SOU
- Likely cause: hardcoded alt-text in template, not parameterized by the actual match data

### Outputs
- Alt-text template parameterized by `homeTeam.name` and `awayTeam.name`
- Pattern: `[Team] player in attacking action` becomes `Mexico player in attacking action` when fixture is MEX vs SOU
- Falls back to generic text if team unknown

### Acceptance
- Homepage alt-text matches the displayed match
- Verify pattern on `/en/matches` and any other fixture surfaces

### Verify command
```bash
curl -s https://kickoracle.com/en | grep -oE 'alt="[^"]+player in attacking action"'
# Expected: alt-text matches the current "Tonight's Pick" fixture teams
```

---

## SEO-09 · Wire all top-nav items as `<a>` hrefs

**Severity:** Medium · **Effort:** 1 hour · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Bug: nav items "Predictions", "Cities & Travel", "Tournament", "Play", "Fan Zone", "Lingo" appear as text-only in the rendered top nav (links exist in body content but not the persistent nav bar)
- Likely cause: nav array has `label` but no `href` for these items

### Outputs
- Every top-nav item is an `<a>` element with a working `href`
- Active-route highlighting works

### Acceptance
- Click each top-nav item; lands on the expected destination
- Nav HTML contains `<a href="..."` for every item

### Verify command
```bash
# Quick visual: load homepage and check nav links
curl -s https://kickoracle.com/en | grep -oE '<a[^>]+href="[^"]+">(Predictions|Cities|Tournament|Play|Fan Zone|Lingo)' | sort -u
# Expected: 6 matches, one per nav item
```

---

## SEO-10 · Fill the empty `Hit rate · 30d` data block on homepage

**Severity:** High · **Effort:** 1 hour · **Workstream:** Engineering + Data · **Agent:** engineer + data

### Inputs
- Current state: `Hit rate · 30d` display on homepage is empty
- Backtest pipeline output (any league or qualifier matches from the last 30 days)
- Even a "based on 30-day backtest of qualifiers" framing is better than empty

### Outputs
- Number renders (e.g., `64.3%`) with a small `i` tooltip linking to `/methodology` for context
- Methodology page transparently states backtest sample size and date range

### Acceptance
- Number is non-zero and renders on every load
- Tooltip text reads: "30-day rolling hit rate on completed fixtures. See methodology for backtest details."

### Verify command
```bash
# Page should show a non-zero percentage in the Hit Rate area
curl -s https://kickoracle.com/en | grep -oP 'Hit rate.{0,200}'
# Expected: contains a "%" near the label
```

---

## SEO-11 · Verify and add FAQ + Article + SportsEvent + SportsTeam schema

**Severity:** Medium · **Effort:** 2 hours · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Current state: FAQ blocks visible on multiple pages (homepage, /predictions, /teams, /teams/*, /pricing) but JSON-LD schema not confirmed via fetch
- Schema types needed:
  - **FAQPage** on /predictions, /teams, /teams/*, /pricing, /methodology
  - **Article** on /power-rankings, /methodology, /blog/*
  - **SportsEvent** on /matches, /bracket fixture cards
  - **SportsTeam** on /teams/*
  - **Organization** sitewide

### Outputs
- All listed schema types validate in [Google Rich Results Test](https://search.google.com/test/rich-results)
- Sitewide Organization schema in `<head>` of every page

### Acceptance
- Rich Results Test returns "Valid" for at least 5 sampled pages
- No "Invalid" or "Warning" entries in Search Console → Enhancements

### Verify command
```bash
# Quick check: schema JSON-LD present
for path in / /en/teams /en/teams/spain /en/predictions /en/bracket /en/power-rankings /en/pricing /en/methodology; do
  count=$(curl -s "https://kickoracle.com$path" | grep -c 'application/ld+json')
  echo "$path: $count JSON-LD blocks"
done
# Expected: each path has >= 1

# Manually verify each via Rich Results Test
echo "Visit: https://search.google.com/test/rich-results?url=https://kickoracle.com/en/teams/spain"
```

---

## SEO-12 · Verify sitemap.xml completeness and submit to Search Console

**Severity:** Medium · **Effort:** 1 hour · **Workstream:** Engineering · **Agent:** engineer

### Inputs
- Current state: `sitemap.xml` exists at `https://kickoracle.com/sitemap.xml` (referenced in robots.txt)
- Sitemap returned binary in audit — likely valid XML with thousands of URLs

### Outputs
- Confirmed: sitemap includes all 19 language variants for every page (e.g., `/zh/teams/spain`, `/es/teams/spain`, etc.)
- Confirmed: sitemap includes programmatic pages — `[lang]/teams/[country]`, `[lang]/groups/[A-L]`, `[lang]/cities/[city]`, `[lang]/compare/[a-vs-b]`, `[lang]/lingo/players/[player]`
- Sitemap split into multiple files if > 50,000 URLs (sitemap index pattern)
- Sitemap submitted to Google Search Console for both `kickoracle.com` and language-specific subpaths if separate properties exist

### Acceptance
- `curl -s sitemap.xml | grep -c '<loc>'` returns >= 1500 URLs (estimate: 48 teams × 19 langs = 912, plus groups × 12, cities × 16, fixtures × ~100, players × ~600, etc.)
- Search Console shows "Submitted" status with no errors

### Verify command
```bash
# Count total URLs in sitemap
curl -s https://kickoracle.com/sitemap.xml > /tmp/sitemap.xml
xmllint --xpath 'count(//*[local-name()="url"])' /tmp/sitemap.xml 2>/dev/null || \
  grep -c '<loc>' /tmp/sitemap.xml
# Expected: 1500+

# Check if sitemap is an index (multi-file)
grep -c '<sitemap>' /tmp/sitemap.xml
# If > 0, it's an index — fetch each child sitemap

# Confirm multi-language URLs in sitemap
grep -oE '<loc>https://kickoracle.com/(zh|es|pt|ar|fr|ja|ko|de)/[^<]+</loc>' /tmp/sitemap.xml | wc -l
# Expected: hundreds, not zero
```

---

## Dispatch order (3-day fix sprint)

```
Day 1 (highest leverage first):
  09:00–11:00  SEO-01 (hreflang)        ← engineer
  09:00–10:00  SEO-03 (rank reconcile)  ← engineer
  10:00–14:00  SEO-02 (methodology)     ← content + engineer (uses next file)
  11:00–13:00  SEO-04 (data zero bug)   ← engineer
  14:00–15:00  SEO-10 (hit rate fill)   ← engineer + data

Day 2:
  09:00–09:30  SEO-05 (bracket title)   ← content
  09:30–10:30  SEO-09 (nav hrefs)       ← engineer
  10:30–11:30  SEO-08 (alt text)        ← engineer
  11:30–12:30  SEO-07 (placeholder links)← content + engineer
  12:30–12:45  SEO-06 (og:url bug)      ← engineer

Day 3:
  09:00–11:00  SEO-11 (schema audit)    ← engineer
  11:00–12:00  SEO-12 (sitemap audit)   ← engineer
  12:00–13:00  Full re-verification pass — run every verify command above
```

## Master verification run (Day 3 afternoon)

```bash
#!/bin/bash
# Save as scripts/seo-verify.sh

URLS=(
  "https://kickoracle.com/en"
  "https://kickoracle.com/zh"
  "https://kickoracle.com/en/teams"
  "https://kickoracle.com/en/teams/spain"
  "https://kickoracle.com/en/predictions"
  "https://kickoracle.com/en/bracket"
  "https://kickoracle.com/en/power-rankings"
  "https://kickoracle.com/en/pricing"
  "https://kickoracle.com/en/methodology"
  "https://kickoracle.com/en/cities/atlanta"
)

for url in "${URLS[@]}"; do
  echo "==== $url ===="
  # Status
  code=$(curl -s -o /dev/null -w "%{http_code}" "$url")
  echo "Status: $code"
  # Title
  curl -s "$url" | grep -oP '<title>\K[^<]+' | head -1
  # Canonical
  curl -s "$url" | grep -oP 'rel="canonical" href="\K[^"]+' | head -1
  # og:url
  curl -s "$url" | grep -oP 'property="og:url" content="\K[^"]+' | head -1
  # hreflang count
  hreflang=$(curl -s "$url" | grep -c 'rel="alternate" hreflang')
  echo "hreflang count: $hreflang  (expected: 20)"
  # JSON-LD count
  jsonld=$(curl -s "$url" | grep -c 'application/ld+json')
  echo "JSON-LD count: $jsonld  (expected: >= 1)"
  # # links (broken placeholders)
  hash_links=$(curl -s "$url" | grep -cE 'href="#"')
  echo "# placeholder links: $hash_links  (expected: 0)"
  echo ""
done
```

Run this verification script as the final step of the 3-day sprint. Every line of output that fails its `expected:` annotation is a bug to fix before the next dispatch.
