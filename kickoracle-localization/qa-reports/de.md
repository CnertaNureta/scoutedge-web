# QA Review: de
- Overall score: 8.6/10
- Sub-scores: native 9/10 · SEO 9/10 · localization 9/10 · conversion 8/10 · factual 7/10 · compliance PASS

## Main issues
(most important first)

1. **FACTUAL — methodology weights are internally inconsistent and contradict the source (out of patch scope, but should be fixed in code).** `predictionsPage.methodFifa` = "FIFA-Ranking (40 %)" and `predictionsPage.methodStability` = "Stabilität & Vertrautheit (15 %)". The English source and the German strategy doc (`de.md`, FAQ F1, line 345) both say **FIFA 35 % / Stability 20 %**. The DACH audience is explicitly data-literate and skeptical — a public-methodology brand that publishes a weight breakdown that doesn't match its own FAQ (and doesn't sum the same way as the source) directly damages the core trust differentiator. These keys are NOT in the allowed patch scope, so they are flagged here only. Correct values: `FIFA-Ranking (35 %)`, `Stabilität & Vertrautheit (20 %)`.

2. **NATIVE / SEO — English word "INTELLIGENCE" sits in the German hero wordmark (in patch scope, fixed).** The hero display stack reads `FUSSBALL / WM 2026 / INTELLIGENCE`. An English noun in the single most prominent visual element undercuts the otherwise-excellent native register and contradicts the localization rationale in `de.md` (point 8: avoid English loanwords where a precise native term exists). The Dutch sibling patch already localized this slot (`title3 → "ANALYSE"`). German should do the same: **`INTELLIGENCE → ANALYSE`**. This is the single clearest, lowest-risk win.

3. **SEO — meta.description trades the trust differentiator for head-term coverage (acceptable, left as-is).** The current description front-loads the high-volume informational cluster (`Auslosung, Gruppen, Spielplan`, `Wann & wo?`) which is the correct call given the keyword brief, but it drops the "unabhängig / Methodik öffentlich" angle that `de.md` recommended. This is a defensible tradeoff for a head term at 201K volume that is contested by Darts-WM; the disambiguation ("Fußball-WM") and intent match are more valuable than the differentiator here. Not churned.

4. **Consistency (low) — `predictionsPage.oddsComparison` = "Quotenvergleich" while `nav.oddsComparison` = "Wahrscheinlichkeitsvergleich" (out of patch scope).** Not a compliance breach ("Quoten" alone is not banned and the page is framed analytically), but the two labels for the same surface diverge. `de.md` recommends "Wahrscheinlichkeitsvergleich" everywhere. Minor; out of the allowed key set.

5. **Conversion (low) — `home.ctaHeadline` is slightly overloaded.** "Analyse statt Lärm — die ganze Fußball-WM 2026" stacks the tagline and a keyword phrase in one line. It reads fine and keeps the keyword, so it is left as-is rather than churned.

## Revised version (recommended edits)
- **Revised SEO title:** unchanged — `Fußball-WM 2026 Prognosen & KI-Analyse | KickOracle` (51 chars, front-loads head term, disambiguates from Darts-WM, already strong).
- **Revised meta description:** unchanged — `KI-Prognosen zur Fußball-WM 2026: Auslosung, Gruppen, Spielplan & Siegchancen aller 48 Mannschaften. Wann & wo? 11. Juni–19. Juli, USA/Kanada/Mexiko.` (149 chars, intent-matched to top questions/related terms, already strong).
- **Revised H1 (hero):** unchanged — `Das Spiel lesen, bevor es angepfiffen wird.` (native football-journalist register; SEO load carried by `headlineLine2`, which is correct for a brand H1).
- **Revised H2s (home tool-cards / sections):** unchanged — `Auslosung & Gruppenanalyse`, `Vollständiger WM-2026-Spielplan`, `Countdown — wann beginnt die WM 2026?`, `Mannschaften vergleichen` already map cleanly to `wm auslosung 2026` (40.5K), `wann/wo`-questions, and `spielplan`. Strong as-is.
- **Rewritten weak sections:**
  - Hero wordmark: `title3` old → `INTELLIGENCE` ; new → `ANALYSE` (removes the only English word in the headline stack; matches the Dutch sibling and the de.md rationale).

No other section is weak enough to justify a rewrite; the v1 pass already implemented the `de.md` strategy faithfully.

## SEO checklist
- **Primary kw (`WM 2026 Prognosen` / `Fußball-WM 2026 Prognosen`):** PASS — present and front-loaded in meta.title, meta.description, hero.headlineLine2, tagline.
- **Disambiguation from Darts-WM (critical — `darts wm 2026` shares the 201K head volume):** PASS — "Fußball-WM 2026" used in title, description, hero, trustStrip, multiple home cards. This is correctly prioritized.
- **High-volume secondary kws (`wm auslosung 2026` 40.5K, `spielplan`, `gruppen`):** PASS — `home.groupAnalysisTitle` = "Auslosung & Gruppenanalyse", `home.fullScheduleTitle` = "Vollständiger WM-2026-Spielplan", `nav.groupAnalysis` = "Auslosung & Gruppen".
- **Question intent (`wann/wo ist die wm 2026`, 4.4K+3.6K+2.9K):** PASS — answered in meta.description ("Wann & wo?"), `home.countdownTitle` ("wann beginnt die WM 2026?") and countdownDesc.
- **Intent match (informational/navigational per brief):** PASS — copy leads with analysis/Prognosen/Tippspiel framing, not transactional betting intent (correct for DACH).
- **No keyword stuffing:** PASS — "Fußball-WM 2026" repetition is purposeful (disambiguation) and reads naturally; no awkward density.
- **title + meta + H1 + H2 + FAQ optimized:** PASS for title/meta/H1/H2. FAQ lives only in `de.md` (not in JSON) and is well-built EXCEPT the methodology-weight figure inherited the same 35/20 vs 40/15 risk — keep FAQ at 35/20 and align the code keys to it.

## Native speaker review notes
- **`title3 → ANALYSE`** (the one patch): confirm "ANALYSE" over alternatives like "INTELLIGENZ" or keeping the loanword. Recommendation stands on "ANALYSE" — it echoes the brand line "Analyse statt Lärm" and is unambiguously native.
- **`Kaderchemie`** — natural compound, reads fluently; no change needed but worth a native eye (de.md also flagged it).
- **`Stärkeranking`** for Power Rankings — fine in DACH; `predictionsPage.powerRankings` still says "Power-Ranking" (loanword) while `features.powerRankings`/`nav.powerRankings` say "Stärkeranking". Minor inconsistency, out of patch scope.
- **Du-form** is consistent across all in-scope copy and appropriate for DE/AT/CH digital products. PASS.
- **`Tagesanalyse`** consistently used for Daily Briefing across nav + features. Good, native, on-strategy.
- **Needs-SEO-validation:** `WM 2026 Prognosen` exact volume is null in the brief (Semrush didn't return it); the head term `WM 2026` (201K) and `wm auslosung 2026` (40.5K) are the validated anchors and are well covered. No action.
- **Compliance:** verified clean — no "博彩", no "Wettquoten", "Sportwetten", or "Wetten" in user-facing strings; `nav.oddsComparison` correctly uses "Wahrscheinlichkeitsvergleich". `predictionsPage.oddsComparison` = "Quotenvergleich" and one API-tier string "Quoten" are the only "Quoten" instances and are not affiliate-gambling framing.
