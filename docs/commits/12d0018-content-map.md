# Commit 12d0018 Content Map

Commit: `12d0018ff70aeb02281c624f49d822c496201ccc`

Subject: `chore: snapshot WIP before GitHub->GitLab migration`

This document records the logical split for the pre-migration WIP snapshot without rewriting merged history. Treat it as an audit map for future review, cherry-picking, or regression triage.

## Snapshot Size

`12d0018` touched 18 files:

| Files | Insertions | Deletions |
| --- | ---: | ---: |
| 18 | 224 | 271 |

## Recommended Logical Groups

### 1. SEO Verification And Metadata Guards

Intent: tighten production SEO verification and prevent invalid Google rich-result signals from player pages.

Files:

| File | Change | Recommended commit scope |
| --- | --- | --- |
| `scripts/verify-seo.mjs` | Adds sitemap-index handling, samples a child sitemap, and expands Review/Rating snippet detection. | `test(seo): expand production verifier guards` |
| `src/data/seo-meta.ts` | Adds `MAX_TITLE_WITH_BRAND_LENGTH`, `playerTitleEn`, and trims long Portugal/Belgium team titles. | `fix(seo): cap generated player and team titles` |
| `src/lib/__tests__/seo-i18n-guards.test.ts` | Guards `Person` JSON-LD against `review`, `reviewRating`, and `ratingValue`. | `test(seo): block unsupported player review snippets` |
| `src/lib/__tests__/seo-meta-generators.test.ts` | Verifies every player title fits with the `| KickOracle` suffix. | `test(seo): cover player title length cap` |

Notes:

- This group is mostly validation and metadata generation.
- It can land independently of the page-route changes if the route code already imports compatible helpers.

### 2. Locale-Aware Canonical And Structured Data Wiring

Intent: replace hardcoded production URLs with locale-aware canonicals/alternates and reuse shared structured-data helpers.

Files:

| File | Change | Recommended commit scope |
| --- | --- | --- |
| `src/app/[locale]/cities/[city]/page.tsx` | Uses `buildAlternates`, locale-aware canonical URLs, and marks city JSON-LD as both `Place` and `TouristDestination`. | `fix(seo): localize city canonical metadata` |
| `src/app/[locale]/players/[player]/page.tsx` | Adds `locale` params, retargets canonical to `/teams/[slug]/players/[playerSlug]` when possible, and uses `buildPersonSchema`. | `fix(seo): retarget legacy player canonicals` |
| `src/app/[locale]/teams/[slug]/page.tsx` | Uses `buildAlternates` and locale-aware athlete URLs in `SportsTeam` JSON-LD. | `fix(seo): localize team canonical metadata` |
| `src/app/[locale]/teams/[slug]/players/[playerSlug]/page.tsx` | Uses `buildAlternates`, `playerTitleEn`, and `buildPersonSchema`. | `fix(seo): localize team-player metadata` |
| `src/app/[locale]/teams/page.tsx` | Uses `buildAlternates` and locale-aware team URLs in `ItemList` JSON-LD. | `fix(seo): localize teams index metadata` |

Notes:

- These five files should stay together because they share the same canonical/hreflang cleanup.
- The legacy `/players/[player]` route is intentionally treated as a canonical-retargeting surface, not the primary player detail route.

### 3. Magazine Homepage Performance And Visual System

Intent: reduce homepage font/image/layout cost while preserving the magazine-style design surface.

Files:

| File | Change | Recommended commit scope |
| --- | --- | --- |
| `src/app/[locale]/page.tsx` | Removes homepage-scoped Google Latin font links; keeps script-specific locale fonts. | `perf(home): remove duplicate magazine font loading` |
| `src/app/fonts.ts` | Sets local fonts to `display: optional` and disables preload. | `perf(fonts): reduce font preload pressure` |
| `src/components/home-magazine/HeroA.tsx` | Marks the hero image as priority, provides `sizes`, and removes negative headline letter spacing. | `perf(home): prioritize hero media` |
| `src/components/home-magazine/MagazineHomePage.tsx` | Removes client-side `ResizeObserver` scaling state and moves sizing to CSS variables. | `perf(home): move magazine scaling to CSS` |
| `src/components/home-magazine/home-magazine.css` | Uses local font CSS variables and implements CSS-only artboard scaling. | `perf(home): use CSS-only magazine layout scaling` |
| `src/components/home-magazine/visual-system.tsx` | Replaces raw `<img>` usage with `next/image` through `PhotoPlaceholder`. | `perf(home): use optimized magazine images` |

Notes:

- This group mixes performance and visual-system cleanup but is one coherent homepage rendering pass.
- It should not be bundled with SEO route work in future commits because failures would be debugged through different surfaces.

### 4. Small UX And I18n Fixes

Intent: isolate two small behavior fixes that are not part of the SEO or homepage-rendering work.

Files:

| File | Change | Recommended commit scope |
| --- | --- | --- |
| `src/components/marketing/CountdownStrip.tsx` | Initializes days from `shouldShow()`/`getDaysUntilKickoff()` to avoid a blank first render when applicable. | `fix(marketing): initialize countdown strip state` |
| `src/components/player/MatchProjectionTable.tsx` | Passes a localized `matchupNote` from the parent using `t('keyMatchupTemplate', { matchup })` instead of string replacement in the row. | `fix(i18n): localize match projection notes` |

Notes:

- These are safe to split into separate commits if a future cleanup wants very narrow history.
- They were only grouped here because each file is a small independent fix.

### 5. Live Cache Data Snapshot

Intent: record a regenerated API cache snapshot separately from application logic.

Files:

| File | Change | Recommended commit scope |
| --- | --- | --- |
| `src/data/live-cache.json` | Updates `fetchedAt`, adjusts fixture order/content, and replaces `teamDetails` with an empty object. | `chore(data): refresh live cache snapshot` |

Notes:

- This is the riskiest item in the WIP snapshot because it changes generated data rather than app behavior.
- Keep future `live-cache.json` refreshes as data-only commits so accidental deletions are obvious in review.

## Suggested Split Sequence

If this had been split before merge, the clean sequence would have been:

1. `test(seo): expand verifier and rich-result guards`
2. `fix(seo): localize canonical metadata for city/team/player routes`
3. `perf(home): optimize magazine fonts images and scaling`
4. `fix(i18n): localize match projection note`
5. `fix(marketing): initialize countdown strip state`
6. `chore(data): refresh live cache snapshot`

## Current Recommendation

Do not rewrite history for `12d0018`; it is already part of the merged migration line. Use this document as the durable content map and keep any future cleanup as forward-only commits.
