# QA Review: ar
- Overall score: 8.6/10
- Sub-scores: native 8/10 · SEO 9/10 · localization 9/10 · conversion 9/10 · factual 7/10 · compliance PASS

This page already went through a strong first SEO/localization pass. It is genuinely good: native sports-media register (beIN/Al Jazeera voice), correct dual use of `مونديال` + `كأس العالم`, Saudi/Morocco foregrounded for local intent, and zero gambling vocabulary. The second-round work is therefore surgical, not a rewrite. Only 2 in-scope patches are recommended; the most serious issue (methodology weights) is out of in-scope keys and is flagged for the engineering owner.

## Main issues
(most important first)

1. **FACTUAL — methodology weights are wrong AND internally inconsistent with the source (out of in-scope keys, flagged for owner).**
   `predictionsPage.methodFifa` = "تصنيف FIFA (%40)" and `predictionsPage.methodStability` = "الاستقرار والألفة (%15)". The EN source and the corrected FAQ in `ar.md` both state FIFA = **35%** and Stability = **20%** (Chemistry 30 / Morale 15). The AR JSON ships 40/30/15/15. This directly contradicts the recent commit `3b0400f "correct FAQ weights"` — the FAQ/`ar.md` were fixed but `predictionsPage` in `ar.json` was left stale. It also means the AR page tells two different stories (FAQ: 35/20 vs methodology card: 40/15). These keys are NOT in my in-scope patch list, so no patch is emitted; this must be fixed by whoever owns `predictionsPage.*`. Correct values: تصنيف FIFA (35%) / مؤشر التناغم (30%) / درجة المعنويات (15%) / الاستقرار والألفة (20%).

2. **NATIVE — `hero.title3` = "الاستخبارات" reads as "intelligence *agency* / spy service" (mukhabarat).** This is the literal rendering of the English stacked word "INTELLIGENCE", but in Arabic "الاستخبارات" overwhelmingly denotes a state intelligence/espionage agency, not analytical "intelligence." Stacked under the logo as "كأس / العالم 2026 / الاستخبارات" it is the single most jarring non-native moment on the page. Recommend replacing with the on-brand, keyword-bearing "بالذكاء الاصطناعي" (matches the H1 and the whole product positioning) — this is patched below. (Alternatives a native could also accept: "التحليل" or "ذكاء الكرة".)

3. **NATIVE/CONSISTENCY — `cta.description` uses "تقارير الاستكشاف" for "scouting reports".** "الاستكشاف" means exploration/discovery; the project's own term for a scouting report is "تقرير الكشف" (`playerPage.scoutingReport`). This calque is mildly off-register and inconsistent with the rest of the build. Light fix patched below (also restores the "win-probability analytics" nuance the first pass dropped).

4. **SEO (minor, no patch) — `السعودية والمغرب` repetition density.** Saudi + Morocco are named in `hero.description`, `features.teamsDesc`, AND `home.compareTeamsDesc`. This is good local-intent signalling and not stuffing, but a third repetition in `compareTeamsDesc` is the weakest of the three. Acceptable as-is; left untouched to avoid churning good copy.

5. **POLISH (minor, no patch) — Western-digit grouping `1,128` inside an RTL string** (`home.compareTeamsDesc`). Matches the source and renders acceptably; flagged only for a native bidi spot-check.

## Revised version (recommended edits)
- **Revised SEO title:** (KEEP — already strong, 47 chars, front-loads the 18,100-vol head term `كأس العالم 2026` + `توقعات` + `قرعة` + `الذكاء الاصطناعي`)
  `كأس العالم 2026: توقعات وقرعة بالذكاء الاصطناعي`
- **Revised meta description:** (KEEP — 147 chars, naturally folds in `قرعة المجموعات` [9,900 vol] + `التصفيات` [8,100+4,400 vol] + Saudi/Morocco + free-briefing hook)
  `كأس العالم 2026 بالذكاء الاصطناعي: توقعات، قرعة المجموعات، التصفيات وجدول مباريات الـ48 منتخباً — بما فيها السعودية والمغرب. النشرة اليومية مجاناً.`
- **Revised H1 (hero.headlineLine1):** (KEEP) `توقعات كأس العالم 2026 بالذكاء الاصطناعي.`
- **Revised H2s (home tool-cards / sections):** (KEEP — these are excellent local-SEO calls)
  - `home.groupAnalysisTitle` = `قرعة وتحليل المجموعات` (captures `قرعة كاس العالم 2026`, 9,900 vol)
  - `home.fullScheduleTitle` = `جدول مباريات وتصفيات كأس العالم 2026` (captures `تصفيات` + `جدول مباريات`)
  - `home.countdownTitle` = `متى يبدأ كأس العالم 2026؟` (captures `متى كاس العالم 2026`, 2,900 vol — question intent, well done)
- **Rewritten weak sections (quote old → new):**
  - `hero.title3`: ~~`الاستخبارات`~~ → `بالذكاء الاصطناعي`
    (Removes the spy-agency connotation; the hero stack now reads "كأس · العالم 2026 · بالذكاء الاصطناعي", which is on-brand and keyword-rich.)
  - `cta.description`: ~~`...احصل على تقارير الاستكشاف الكاملة بالذكاء الاصطناعي، وتتبع جاهزية اللاعبين في الوقت الفعلي، وتوقعات دقيقة لكل مباراة...`~~ → `احصل على تقارير الكشف الكاملة بالذكاء الاصطناعي، وتتبّع جاهزية اللاعبين لحظياً، وتحليل احتمالية الفوز لكل مباراة من مباريات مونديال 2026.`
    (Project-consistent scouting term `تقارير الكشف`; `لحظياً` is tighter than `في الوقت الفعلي`; restores the "win-probability analytics" nuance via `تحليل احتمالية الفوز`.)

## SEO checklist
- **Primary keyword present & front-loaded?** YES. `كأس العالم 2026` (head term, 18,100 vol) opens `meta.title`, the H1, and recurs naturally. `توقعات كأس العالم 2026` (the brief's prediction head term) is the H1.
- **Secondary keywords natural?** YES, and unusually well-mined: `قرعة المجموعات` (9,900), `تصفيات` (8,100+4,400), `متى ... 2026` (2,900), `مونديال 2026` all appear in titles/descriptions without feeling forced.
- **Intent match (vs keyword brief)?** YES. Brief intent is mixed informational + transactional pre-kickoff; copy leads informational (schedule, draw, group analysis, team dossiers) with a soft free-newsletter CTA — correct for this audience.
- **No keyword stuffing?** MOSTLY. Only soft flag is triple `السعودية والمغرب` across hero/features/compare; still within natural bounds.
- **Title + meta + H1 + H2 + FAQ optimized?** Title ✅ / meta ✅ / H1 ✅ / H2s ✅ (tool-card titles carry the high-volume terms) / FAQ ✅ (in `ar.md`: questions map to `متى تنطلق`, Saudi/Morocco coverage, accuracy/backtest — all real search intent). One caveat: the FAQ in `ar.md` uses the CORRECT 35/30/15/20 weights, but the on-page `predictionsPage` methodology card uses wrong 40/30/15/15 — fix for both SEO trust and factual accuracy.

## Native speaker review notes
- **`الاستخبارات` (hero.title3)** — confirm the replacement `بالذكاء الاصطناعي` reads cleanly stacked under the wordmark; if the brand wants a one-word slug there, a native may prefer `التحليل`. The original `الاستخبارات` should NOT ship (spy-agency reading). Note: `الاستخبارات` is fine *in body copy* like `التحليل والاستخبارات` (sections.analysisTitle) where context disambiguates — the problem is only the bare stacked hero word.
- **`تقرير الكشف` vs `تقرير الاستكشاف`** — `الكشف` is already the project standard (playerPage); confirm Maghreb readers also accept `الكشف` over `الاستطلاع`.
- **`القرعة والمجموعات` / `قرعة وتحليل المجموعات`** — strong SEO, natural register; confirm `قرعة` (draw) is still the user-facing label they want now that the draw has occurred (it reads slightly pre-draw). Acceptable either way.
- **`انسجام التشكيلة` / `انسجام الفريق`** — confirmed natural in Gulf; Maghreb reviewer should sanity-check vs `تناسق التشكيلة` (carried over from `ar.md` note 2).
- **`الاحترافية` / `الباقة الاحترافية`** (cta.title/button) — reads as "professional/premium"; fine, but a native could weigh `الاحترافية` vs `المتميزة` for the premium tier. Left as-is (good).
- **Bidi spot-check** — `1,128` (Western digits + Latin comma) inside `home.compareTeamsDesc`; verify rendering in the live RTL layout.
- **Compliance** — PASS. No `مراهنات/رهان/حظوظ/أوفاض/قمار` anywhere; win probability is consistently `احتمالية الفوز`; `oddsComparison` nav = `مقارنة الاحتمالات` (non-gambling). Banned CN term `博彩` is irrelevant to Arabic and absent.
