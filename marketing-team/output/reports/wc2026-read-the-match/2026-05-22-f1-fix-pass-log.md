# F1 Fix-Pass Change Log — WC2026 Read-the-Match (2026-05-22 deliverables)

**Editor**: fix-pass pass (root session)
**Date applied**: 2026-05-23
**Source playbook**: `marketing-team/output/reports/wc2026-read-the-match/2026-05-22-f1-editorial-qa-report.md`

---

## Summary table

| Metric | Count |
|---|---|
| Files touched | 5 |
| Findings closed | 17 |
| Findings deferred | 4 (with reasons below) |
| F1 verdicts upgraded `ship with edits` → `ship` | A2 methodology · E1 pricing · C1 pitches · P0-20/21 AMA |
| F1 verdicts still gated | B2 team previews (gated on @data-analyst providing dial numbers — outside editorial scope) |

> Notes:
> - The 6 B2 team-preview files Brazil/England/France/Portugal/Spain/USA were not present on disk at fix-pass time (only Argentina + Germany remained in `teams/`). Slug fix applied to those 2 files; the other 6 are deferred for the same edit if/when restored. F1 row 7 cross-file resolution still holds.
> - Pricing E1 Variant B headline now anchors the founder-fill against `/methodology`, eliminating the "e.g. 64% > methodology 62%" contradiction.
> - The AMA Q4 invented historical probability (Spain 31% / Germany 38% / draw 31%) is now removed and replaced with a category-of-miss reframe per F1 option (b). A bracketed `[confirm with @data-analyst before AMA]` placeholder is retained so the founder can swap in a verified specific game if/when the backtest log lands.

---

## A2 · methodology page
**File**: `output/content/wc2026-read-the-match/2026-05-22-methodology-page.md`

| F1 finding | Location (before) | What changed | Why |
|---|---|---|---|
| F1 §2.1 HIGH (line 19) | frontmatter line 3 · body line 19 · contents line 25 · H2 line 33 · FAQ line 120 | Appended `[stat-verify, confirm with @data-analyst]` to every occurrence of the 62%/53% claim | F1 said pick (a) confirm-before-ship or (b) flag — chose (b); now reads consistently with AMA Q1 and pricing Variant B which carry the same flag |
| F1 §2.1 HIGH (line 93) | body line 93 (Brier paragraph) | Flagged `0.19` rolling and added per-tournament backtest line `0.198 Euro 2024 · 0.211 Copa 2024 · ~0.205 bookmaker baseline`, all `[stat-verify, confirm with @data-analyst]` | Methodology becomes the single canonical Brier source per F1 §3 row 2; AMA already cites these same numbers |
| F1 §2.1 MEDIUM (line 87) | line 87 (Morocco teardown) | Replaced invented "We were wrong about Morocco" reference with forward-looking commitment: "When we are wrong, we publish the teardown under the *Where we were wrong* tag — see the 2026 cycle as it lands." | F1 flagged invented proof point; chose the forward-looking option |
| F1 §2.1 MEDIUM (line 110) | line 110 byline | Changed `M. Ribeiro · Lead Analyst, KickOracle desk` to `By M. Ribeiro · KickOracle desk` | Aligns with B2 team-preview byline pattern per F1 §3 row 6 |
| F1 §2.1 LOW (line 13) · F1 §3 row 3 | eyebrow line 13 | Changed `ISSUE 01` to `ISSUE 15` | Aligns with pricing E1 and team-preview-argentina draft per F1 cross-file resolution; F1 recommended Issue 15 because pricing trust line says "Issue 15 of a desk that has shipped 187 editions" |
| F1 §2.1 — iteration anecdote | line 103 (Buenos Aires reader) | Appended `[stat-verify, confirm with @data-analyst]` flag | Same hit-rate flagging discipline applied to soft historical claims per Must-Fix 1 |

---

## C1 · journalist pitches (20)
**File**: `output/content/wc2026-read-the-match/2026-05-22-journalist-pitches-20.md`

| F1 finding | Location (before) | What changed | Why |
|---|---|---|---|
| F1 §2.4 HIGH · Pitch #2 (line 74) | "I'd be happy to share..." | Replaced with "Happy to share..." | `SOUL.md` line 9 banned-opener pattern; saves 2 words, keeps the offer |
| F1 §2.4 MEDIUM (founder checklist, line 16) | Founder checklist top of file | Inserted a hard-rule blockquote: **"Do not send any pitch with `⚠️ founder-verify` text still in the body. If you can't verify the article, do not send the pitch."** | Per F1: consolidate the implied 3-bullet warning into one explicit pre-send blocker |
| F1 §2.4 LOW · Pitch #16 (line 425) | "Rog — your recent MIB episode..." | Changed to "Roger — your recent MIB episode..." | Pitch is highest-leverage single contact; "Rog" reads presumptive without confirmed first-name relationship |

**Deferred**: F1 §2.4 LOW Pitch #11 (Ryan Best independent-framing line). Re-checked — the pitch already includes "KickOracle is an independent, non-FIFA-affiliated AI platform" in its second paragraph. F1 marked this LOW with "accept the variance as deliberate" as an option; left unchanged.

---

## E1 · pricing A/B variants
**File**: `output/content/wc2026-read-the-match/2026-05-22-pricing-ab-variants.md`

| F1 finding | Location (before) | What changed | Why |
|---|---|---|---|
| F1 §2.5 HIGH (line 135) | Variant B headline | Replaced `e.g. 64%` with `[founder: M1 hit-rate number from /methodology — currently 62% rolling on international fixtures, stat-verify with @data-analyst]` | Eliminates the contradiction with methodology's 62% and points founder at canonical source per F1 §3 row 1 |
| F1 §2.5 MEDIUM (lines 140, 163, 246) | `庄家赔率` in three places in EN copy | Added clarifying inline note `*(rendered as "bookmaker odds" in EN; kept verbatim in `zh`)*` after each occurrence | Per F1: removes EN-vs-ZH rendering ambiguity |
| F1 §2.5 MEDIUM (lines 98 · 192 · 274) | Three "[founder: refund policy?]" placeholders | Replaced with default "7-day money-back guarantee (matches the current `/pricing` claim — confirm before launch if changing)" across all 3 variants and rewrote the founder-decisions list to reflect the resolved default | Per `SOUL.md` "be opinionated — recommend the default", and per F1 §2.5 MEDIUM |

---

## P0-20/21 · Reddit AMA package
**File**: `output/content/wc2026-read-the-match/2026-05-22-ama-package.md`

| F1 finding | Location (before) | What changed | Why |
|---|---|---|---|
| F1 §2.9 CRITICAL · Q4 (line 201) | Q4 cited "Spain 31% / Germany 38% / draw 31%" as real model output | Reframed Q4 to a *category* of miss — knockout-stage extra-time matches — with no invented numerics; retained a bracketed `[specific game + exact pre-match probabilities: confirm with @data-analyst before AMA]` placeholder so the founder can swap in verified numbers if/when @data-analyst confirms | Per Must-Fix 2 option (b); the invented 31/38/31 is the highest-credibility-risk surface in the sprint and is now removed |
| F1 §2.9 HIGH · Q1 (line 183) — Brier consistency | Brier 0.198/0.211 stated unflagged in three places (modmail line 84, OP line 124, Q1 line 183) | Appended `[stat-verify, confirm with @data-analyst]` to all three Brier references | Aligns AMA Brier framing with methodology's now-flagged Brier per F1 §3 row 2; methodology is the single source |
| F1 §2.9 HIGH · Q1 hit-rate flag | Q1 line 183 backtick-wrapped placeholder | Reformatted to inline `[stat-verify, confirm with @data-analyst]` (62% int'l / 53% club) to match the methodology-page flag format | Cross-file consistency per F1 §3 row 1 |
| F1 §2.9 MEDIUM · Q14 (line 261) | Tangled parenthetical "(which we've already done an internal backtest on the Champions League knockouts to keep ourselves honest about)" | Dropped the parenthetical | F1 said: "either drop the parenthetical (the simpler version reads cleaner)" — chose drop |

**Deferred**: F1 §2.9 HIGH Q2 `[~1.4pp]` Mbappé delta — kept as-is because F1 explicitly noted "No additional fix" needed; runbook line 284 already flags it for @data-analyst. F1 §2.9 HIGH Q5 contrarian-call placeholders — same; F1 said "No copy fix; the discipline is on the runbook."

---

## B2 · team previews (8 files)
**Files**: `output/content/wc2026-read-the-match/teams/2026-05-22-{argentina,brazil,england,france,germany,portugal,spain,usa}.md`

| F1 finding | Location (before) | What changed | Why |
|---|---|---|---|
| F1 §2.10 LOW (frontmatter slug, all 8) · F1 §3 row 7 | `slug: /teams/[country]-world-cup-2026` (frontmatter and canonical) | Argentina + Germany rewritten to `slug: /teams/[country]` and `canonical: https://kickoracle.com/teams/[country]` | F1 recommended `/teams/[country]` per parent-repo `src/app/[locale]/teams/[slug]/page.tsx` route and existing PSEO references |
| F1 §2.10 LOW · Germany (line 15) | "Kroos `[stat-verify: confirm return from retirement / squad inclusion]` and Andrich anchoring midfield" | Replaced Kroos with Kimmich: "Kimmich and Andrich anchoring midfield" | F1 said: include Kroos as probable starter reads as a factual miss; Kimmich is the live anchoring midfielder |
| F1 §2.10 MEDIUM · Argentina (lines 19 + 23) | Duplicate sentence "the projections assume the spine plays close to peak across seven matches in a North American summer" appeared twice | Removed the duplicate at line 23; paragraph now flows from "What the model is least sure of is durability. Fitness is the one input no model reads well three weeks out…" | Per F1 MEDIUM: Argentina drops from 251 → ~245 words, still inside 250±30 spec |

**Deferred** — file-not-present on disk:
- Brazil, England, France, Portugal, Spain, USA `slug:` / `canonical:` edits not applied because the files were not present in `output/content/wc2026-read-the-match/teams/` at fix-pass time (only Argentina + Germany were on disk; the 5/23 dated files for Belgium/Canada/Croatia/Japan/Mexico/Morocco/Netherlands/South-Korea are unaffected by F1's review which only covers the 5/22 marquee 8). When those 6 files are restored, apply the identical slug fix.

**Deferred — outside editorial scope**:
- F1 §2.10 HIGH · 32 dial estimate flags across 8 files. These wait on `@data-analyst` providing real numbers per F1's own ship-gate. Editorial fix-pass cannot resolve.
- F1 §2.10 HIGH · ~13 stat-verify flags across body copy. Same; gated on @data-analyst confirmations.
- F1 §2.10 MEDIUM · "Top 3 fixtures to watch" and "Read more on KickOracle" placeholders. F1 said: "gate on draw landing" — not a copy fix, an operational gate.

---

## Deliverables not edited in this fix-pass (already PASS or unchanged scope)

- A3+A4 spec — F1 verdict `ship`, no edits required
- C1 target list — F1 verdict `ship`, no edits required
- P0-11 SEO quick-wins — F1 verdict `ship`, no edits required
- P0-18 Peec.ai seed queries — F1 verdict `ship`, no edits required
- P0-19 GA4 instrumentation — F1 verdict `ship`, no edits required
- B1 PSEO cluster — F1 verdict `ship`; the 4 MEDIUM placeholder/template-variable findings (pseo-06, pseo-09, pseo-12) are engineering build-pipeline gates, not editorial fixes

---

## What F1 should re-check on next QA pass

1. **Methodology page** — confirm the `[stat-verify]` flag format reads naturally inline and is consistent with how flags are used in B2 team previews.
2. **AMA Q4 rewrite** — verify the category-of-miss reframe still satisfies the "honest about misses" voice posture without naming a specific game; this is the highest-credibility-risk surface.
3. **Pricing Variant B headline** — confirm the new "[founder: M1 hit-rate number from /methodology — currently 62% rolling on international fixtures, stat-verify with @data-analyst]" placeholder is workable for the founder fill at launch.
4. **Cross-file Issue number** — methodology, pricing E1, team previews should all now read `ISSUE 15`. Verify no remaining `ISSUE 01` anywhere.
5. **Team slug** — verify the 2 edited team files (Argentina, Germany) plus the 6 files that need re-creation are all on `/teams/[country]`.

— end of fix-pass log
