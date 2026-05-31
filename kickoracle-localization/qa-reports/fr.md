# QA Review: fr
- Overall score: 8/10
- Sub-scores: native 9/10 · SEO 9/10 · localization 9/10 · conversion 8/10 · factual 5/10 · compliance PASS

This page is one of the strongest in the localization set: native-grade French copy, deliberate cultural reimagination (café/WhatsApp, "de Paris à Dakar", France 2018, Morocco 2022), and an SEO surface that front-loads the real head term and the two giant secondary terms (`qualification` 110K, `tirage au sort` 60.5K). The single thing dragging the overall score down is a **factual error in the published methodology weights** — which is doubly damaging because the brand explicitly sells "méthodologie transparente / poids de calcul publics". That key is out-of-scope for the v2 patch, so it is escalated below rather than silently patched.

## Main issues

1. **[CRITICAL — factual] Methodology weights are wrong and contradict the English source.** `predictionsPage.methodFifa` = "Classement FIFA (40 %)" and `predictionsPage.methodStability` = "Stabilité et Familiarité (15 %)". The English source is **FIFA 35 % / Stability 20 %** (Chemistry 30 % / Morale 15 % are correct). The FR version invents a 40/15 split. Both numbers sum to 100 %, so it looks internally plausible — which is exactly why it will ship unnoticed — but it publishes false "public weights" on a product whose core trust claim is that the weights are public and auditable. The same wrong 40 %/15 % split is propagated through `kickoracle-localization/fr.md` (FAQ Q2 and the H-outline). **These keys are NOT in the in-scope patch list**, so this must be fixed by the team directly in `messages/fr.json` (and in `fr.md`). This is the top action.

2. **[LOW — consistency] Hero CTA roles are swapped vs the English source.** EN `hero.secondaryCta` = "Top Contenders"; FR `hero.secondaryCta` = "Qui va gagner ?" while FR `hero.ctaTertiary` = "Les favoris au titre". The labels are both good French, and "Qui va gagner ?" is actually an excellent question-intent CTA, so no copy change is needed — but verify the button each string is wired to still points to the intended destination (the "who will win" CTA should route to predictions/contenders, not the briefing). No patch; QA flag only.

3. **[LOW — SEO/native] `home.blogDesc` is the one flat, keyword-light card** among an otherwise keyword-aware set. "Analyses accessibles, essais sur le tournoi et guides de la Coupe du Monde." drops the year and reads generic next to the other tool cards. Light improvement patched below.

4. **[INFO — native register] "Prédictions IA" vs "Pronostics IA" inconsistency in nav/labels.** The page (correctly) leads everywhere with *pronostics* — the term French fans actually search — but `nav.aiPredictions` = "Prédictions IA", `predictionsPage.heading` = "Prédictions IA…", and several feature labels say "prédictions". This is acceptable (both terms are understood and some surfaces are app-internal, not landing SEO), and `nav.aiPredictions` is out of in-scope keys, so no churn — but the team should know the page is mixing the two. Not patched.

5. **[INFO] `trustStrip.i18n` says "19 langues"** — consistent with the English source ("19 languages"). Correct, kept.

## Revised version (recommended edits)

- **Revised SEO title:** *(no change — already strong)* `Coupe du Monde 2026 : Pronostics IA & Analyse | KickOracle` (58 chars; leads with the 201K head term + primary "Pronostics IA").
- **Revised meta description:** *(no change — already strong)* current 149-char string already packs `qualifiés` + `tirage au sort` + group analysis + 48 sélections + "Qui va gagner ?" + "Gratuit." Re-engineering it would only risk the two huge secondary terms.
- **Revised H1:** *(no change)* The live H1 surface is `hero.headlineLine1` + `headlineLine2` = "48 nations. 104 matchs. / Le pronostic IA de chaque match de la Coupe du Monde 2026, mis à jour chaque jour." — strong, keyword-front-loaded, native. (Note: the editorial H1 proposed in `fr.md`, "Lisez le match avant qu'il se joue.", is excellent but is NOT what the JSON ships; if the team wants that punchier line live, it would go in `hero.headlineLine1` — optional, not patched to avoid churning a working headline.)
- **Revised H2s (home tool-cards / sections):** Only one card needs help — see `home.blogDesc` below. The rest (`groupAnalysisDesc`, `fullScheduleDesc`, `countdownDesc`, `compareTeamsDesc`) already surface `tirage au sort`, `qualifiés`, `heure française`, and `1 128 confrontations` naturally. No churn.
- **Rewritten weak sections (quote old → new):**
  - `home.blogDesc`
    OLD: "Analyses accessibles, essais sur le tournoi et guides de la Coupe du Monde."
    NEW: "Analyses sans jargon, décryptages tactiques et guides de la Coupe du Monde 2026 — pour comprendre, pas seulement suivre."
  - `predictionsPage.methodFifa` / `methodStability` → fix to **35 %** / **20 %** *(out of patch scope — team to apply directly; shown here for completeness)*.

## SEO checklist

- **Primary kw** (`pronostic(s) coupe du monde 2026` + head `coupe du monde 2026`): PASS — present in meta.title, meta.tagline, hero, multiple H2 descs. Uses the **singular "pronostic"** in the hero line and meta description, matching the locale note that singular outranks plural. 
- **Secondary kw** (`qualification` 110K, `tirage au sort` 60.5K, `éliminatoire` 40.5K): PASS — `qualifiés` + `tirage au sort` are both in the meta description and in `groupAnalysisDesc`/`fullScheduleDesc`. This is the single biggest SEO win on the page and it is done well. (`éliminatoire` itself is only lightly present; covered indirectly via "phase à élimination directe" on the bracket page — acceptable.)
- **Intent match** (informational + match-day transactional, per brief): PASS — leads with free analysis + "Qui va gagner ?" question CTA (mirrors `qui est qualifié` / `où se déroule` question cluster), paid Pass is secondary.
- **No stuffing**: PASS — "Coupe du Monde 2026" repeats but always inside natural sentences; density is editorial, not spammy.
- **title + meta + H1 + H2 + FAQ optimized**: PASS for title/meta/H1/H2. FAQ lives in `fr.md` only (not in JSON), is well-targeted (France peut-elle gagner / Sénégal-Maroc / heure française) — but **carries the wrong 40 %/15 % weights in Q2**; fix when the methodology numbers are corrected.

## Native speaker review notes

- **Methodology numbers (blocking):** independent of language, FIFA 40 %/Stability 15 % must be corrected to 35 %/20 % to match the model. A French sports reader who cross-references the EN or the Méthodologie page will spot the contradiction.
- **"Pronostics" vs "Prédictions":** confirmed correct strategic lead on *pronostics* for SEO. Recommend the team align stray "Prédictions IA" labels (`nav.aiPredictions`, `predictionsPage.heading`) to "Pronostics IA" in a future pass for term consistency — not urgent, both are valid French.
- **"Cohésion d'équipe":** correctly chosen over "chimie d'équipe" as the dominant analytical football term. Kept consistently. Good.
- **"Pass Tournoi":** Anglo-French hybrid brand term. Reads acceptably to FR/BE audiences; a West-African-market editor should confirm it doesn't feel awkward, but no change recommended — it is a product name.
- **"de Paris à Dakar" (trustStrip.i18nDesc):** strong diaspora signal, reads as inclusive not performative. Keep.
- **"Qui va gagner ?" hero CTA:** native and high-intent; just verify routing (issue #2).
- **Register check on `home.blogDesc` revision:** "sans jargon" and "décryptages tactiques" are standard FR sports-journalism register; "pour comprendre, pas seulement suivre" mirrors the brand's "contexte, pas des appâts commerciaux" voice. Safe.
