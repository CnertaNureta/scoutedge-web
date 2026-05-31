# QA Review: pl
- Overall score: 8/10
- Sub-scores: native 9/10 · SEO 7/10 · localization 9/10 · conversion 8/10 · factual 6/10 · compliance PASS

The Polish localization is one of the stronger ones in this set: it is genuinely *rewritten from intent*, not translated. The strategy doc (`pl.md`) correctly caught that Poland did NOT qualify (lost the playoff to Sweden 3:2, 31 March 2026) and the copy is consistently written for the passionate-spectator frame — no false "Biało-Czerwoni na mundialu" claims, "kibic" instead of "fan", "mundial" alongside "Mistrzostwa Świata", anti-bookmaker positioning, and the pub line ("podyskutować przy piwie") that lands natively. Native fluency and localization depth are excellent.

The score is held back by **three factual-accuracy slips inside the live JSON** (not in the strategy doc), one of which is the same class of bug the repo's most recent commit ("correct FAQ weights") was trying to stamp out. None are compliance problems; all are fixable and two of them ARE in patch scope.

## Main issues
(most important first)

1. **FACTUAL — methodology weights in `predictionsPage` are wrong (out of patch scope, flag for owner).** `pl.json` ships `methodFifa` = "Ranking FIFA (40%)" and `methodStability` = "Stabilność i Znajomość (15%)". The English source and the product methodology are FIFA **35%** / Chemistry 30% / Morale 15% / Stability **20%**. The `pl.md` strategy FAQ *also* says 35% / 20%. So the rendered PL predictions page contradicts both the source and your own FAQ copy. They still sum to 100%, so it looks plausible — which is exactly why it is dangerous. These keys (`predictionsPage.methodFifa`, `predictionsPage.methodStability`) are NOT in the allowed patch list, so I did not patch them; fix at source. (FAQ #1 in `pl.md` correctly says 35%/20% — the divergence is purely inside `predictionsPage` in the JSON.)

2. **FACTUAL — `home.groupAnalysisDesc` says "dla każdej ósemki" (each group of EIGHT).** World Cup 2026 has **12 groups of four** (48 ÷ 12 = 4). "Ósemka" reads as a group of eight to a Polish football fan and is simply wrong. PATCHED → "dla każdej grupy".

3. **FACTUAL — `home.fullScheduleDesc` says "od eliminacji do finału" (from the qualifiers to the final).** The 104-match schedule is the tournament proper (group stage → final); qualifiers (eliminacje) are a separate phase and are NOT in this schedule. "Eliminacje" is a great keyword (6,600 vol) but it is factually wrong *here*. PATCHED → "od meczu otwarcia po finał" (consistent with `countdownPage` which already centers the opening match).

4. **SEO — H1 buries the primary keyword.** `hero.headlineLine1` = "48 drużyn. 104 mecze." leads the H1 with stats; the keyword ("prognozy / typy / Mistrzostwa Świata 2026") only appears in line 2. The English source leads its H1 with "World Cup 2026 predictions." Front-loading matters for the on-page H1 signal. PATCHED → line 1 carries "Typy i prognozy AI na Mistrzostwa Świata 2026."; the 48/104 stat hook moves to line 2 so nothing is lost.

5. **SEO — meta misses "eliminacje" (6,600 vol, the #3 related term).** Polish fans followed the eliminacje intensely *because* the national team's fate was decided there. Adding it to the meta description is locale-accurate and captures real volume. PATCHED (description).

6. **Meta title fluency nit.** "Typy AI i Prognozy" reads slightly oddly — "AI" appears to modify only "Typy". Re-ordering to "Typy i Prognozy AI" lets AI modify the whole pair and reads more naturally, without disturbing the keyword set. PATCHED (minor).

7. **Out-of-scope leakage (note for owner, not patched — keys not in allow-list):**
   - `oddsPage` ships large untranslated English blocks: `heading`, `description`, `valueBets`/`valueBetsDesc`, `fullOddsTable`, `bestOdds`, `howOddsWork`, multiple `method*` keys, `disclaimer`, `decimalOdds`, `avgOdds`. This whole page is half-English in production.
   - `predictionsPage.longShots` = "Dark Horses", `leaderboardPage.anonymous` = "Anonymous", `auth.signOut` = "Sign Out", `formationsPage` (`selectTeam`/`formation`/`lineup`/`empty`/`autoFill`/`clear`/`aiSquadAnalysis`/`aiSquadDesc`), `pointsPage` (`action`/`coins`/`frequency`/`predictions`/`challenges`/`leaderboard`/`store`), `developersPage.heroTitle2`/`p95Latency`, `pwa.*`, `chat.*`, `dailyBriefingPage.freeSignalsNote` has a typo "briefiingi". Recommend a separate full-coverage sweep.

## Revised version (recommended edits)

- **Revised SEO title:** `Mistrzostwa Świata 2026: Typy i Prognozy AI | KickOracle` (56 chars — within 60)
- **Revised meta description:** `Typy i prognozy AI na Mistrzostwa Świata 2026: kto wygra? Analiza 48 drużyn, 104 meczów, grup i eliminacji. Bez reklam, z jawną metodologią.` (140 chars — within 155)
- **Revised H1 (hero.headlineLine1 + headlineLine2):**
  - Line 1: `Typy i prognozy AI na Mistrzostwa Świata 2026.`
  - Line 2: `48 drużyn, 104 mecze, prawdopodobieństwo wygranej — aktualizowane codziennie.`
- **Revised H2s (home tool-cards):**
  - `home.groupAnalysisDesc` (old → new):
    - OLD: "Dogłębna analiza wszystkich 12 grup MŚ 2026 — stan tabeli, kto awansuje i prognozy AI dla **każdej ósemki**."
    - NEW: "Dogłębna analiza wszystkich 12 grup MŚ 2026 — stan tabeli, kto awansuje i prognozy AI dla **każdej grupy**."
  - `home.fullScheduleDesc` (old → new):
    - OLD: "Wszystkie 104 mecze turnieju — **od eliminacji do finału**. Stadiony, daty i miasta-gospodarze w jednym terminarzu."
    - NEW: "Wszystkie 104 mecze turnieju — **od meczu otwarcia po finał**. Stadiony, daty i miasta-gospodarze w jednym terminarzu."

- **Rewritten weak sections:**
  - Hero (quote old → new):
    - OLD `headlineLine1`: "48 drużyn. 104 mecze." / OLD `headlineLine2`: "Prognozy AI na Mistrzostwa Świata w piłce nożnej — codziennie aktualizowane."
    - NEW `headlineLine1`: "Typy i prognozy AI na Mistrzostwa Świata 2026." / NEW `headlineLine2`: "48 drużyn, 104 mecze, prawdopodobieństwo wygranej — aktualizowane codziennie."
    - Why: front-loads the head keyword into the H1's first line, preserves the 48/104 stat hook in line 2, replaces the English-flavoured open with a native keyword-bearing line. "Prawdopodobieństwo wygranej" matches the term already used in `predictionsPage.winProbability`.

## SEO checklist
- **Primary kw present & front-loaded:** PARTIAL→FIXED. "Mistrzostwa Świata 2026" / "Typy" / "Prognozy" are all in title + meta + (after patch) the H1's first line. Before the patch the H1 led with stats.
- **Secondary kw natural:** YES. "kto wygra" (high-volume question), "48 drużyn", "104 mecze", "grup", and now "eliminacje" (6,600 vol) are woven in naturally. "w piłce nożnej" disambiguator is present in tagline/headlineLine2-era copy and meta context.
- **Intent match:** YES. Brief is informational-dominant + transactional-secondary; copy leads with free-tier framing ("Bez reklam", "Darmowe prognozy") and analytical depth, matching Polish skeptical/price-sensitive intent.
- **No keyword stuffing:** YES. Density is comfortable; no robotic repetition.
- **title+meta+H1+H2+FAQ optimized:** title YES, meta YES (after eliminacje add), H1 YES (after front-load), H2 tool-cards YES (group/schedule descs carry MŚ 2026 + intent), FAQ — the `pl.md` FAQ is well-optimized and accurate, BUT note the JSON `predictionsPage` weight bug above is a factual defect on the rendered predictions surface.

## Native speaker review notes
- **"ósemka" vs "grupa"** — confirmed wrong in `groupAnalysisDesc`; "grupa" is the correct and natural fix (a fan would read "ósemka" as 8 teams). High confidence.
- **"eliminacje" placement** — keep it OUT of `fullScheduleDesc` (the 104-match schedule has no qualifiers) but IN the meta description, where it is accurate as a topical/related term and resonant for the Polish audience whose team exited at the playoff.
- **"prawdopodobieństwo wygranej"** — preferred over the English "win-probability"; already the established term in `predictionsPage.winProbability`. Good consistency.
- **"Typy" register** — sanctioned PL sports term; not gambling-regulated by itself. The copy correctly avoids "kupony" (= betting slip) and "zakłady" as a self-description, per the strategy doc. Compliance PASS.
- **"dossier" / "wywiad"** — `pl.md` flagged these for review; the live JSON uses "dossier" sparingly and uses "Wywiad"/"analiza" for intelligence. "Wywiad" survives in several headings (`sections.analysisTitle` = "Analiza i Wywiad", `dailyBriefingPage.badge` = "Dzienny Wywiad", `footer.copyright`). It reads as "interview/intelligence" and is acceptable in an analyst-product register, but a native editor may prefer "Analiza" everywhere for consistency. Not patched (mostly out of scope / acceptable).
- **Needs-SEO-validation:** "typy mistrzostw świata 2026" head volume is null in the brief (Semrush gap) — title/meta lean on the confirmed 12,100-vol "mistrzostwa świata (w piłce nożnej) 2026" cluster, which is the safer anchor. The prediction-term bet is reasonable but unverified by volume.
