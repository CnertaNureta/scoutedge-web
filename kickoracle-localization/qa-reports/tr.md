# QA Review: tr
- Overall score: 7.5/10
- Sub-scores: native 8/10 · SEO 8/10 · localization 8/10 · conversion 7/10 · factual 5/10 · compliance PASS

This is a strong, genuinely-rewritten localization (not a translation). The hero, trust strip, features and home tool-cards read like native Turkish sports-media copy, and the keyword strategy is well grounded in the Semrush brief — `elemeleri` (14.8K) and `nerede / ne zaman` (9.9K) are front-loaded in the right surfaces. The score is held down almost entirely by **factual-consistency defects that were introduced during localization**, the most serious of which is a methodology-weight number that contradicts both the English source and the repo's most recent commit.

## Main issues

1. **CRITICAL (factual) — methodology weights are wrong and self-contradicting.** `predictionsPage.methodFifa` = "FIFA Sıralaması (%40)" and `predictionsPage.methodStability` = "İstikrar ve Tanışıklık (%15)". The English source is FIFA **35%** and Stability **20%** (`methodFifaDesc` in EN even hard-codes "Why 35%?"). The TR markdown brief itself (tr.md FAQ S2, lines 174 & 386) correctly states 35/30/15/20. So the shipped JSON is the only place carrying 40/30/15/15. Repo commit `3b0400f "fix: ... correct FAQ weights"` shows these weights are actively governed — this is a regression. **Out of patch scope** (`predictionsPage.*` is not in the allowed in-scope key list), so it must be fixed by the content/eng team directly, but it is the single most important finding.

2. **HIGH (factual) — "A'dan H'ye" in `features.teamsDesc` is wrong for a 48-team tournament.** The copy says "Tüm 12 grup, A'dan H'ye eksiksiz kapsanmıştır" (all 12 groups, A through H). 2026 has **12 groups (A–L)**; A–H is the old 8-group / 32-team format. This is an invented detail not in the EN source ("for every World Cup 2026 nation") and it is internally contradictory ("12 grup … A'dan H'ye"). Patchable.

3. **HIGH (factual) — "Grup aşamasından elemelere tüm … fikstür" overstates scope in `features.matchesDesc`.** EN is scoped to "Every **group-stage** fixture with AI win-probability predictions." The TR card promises the entire schedule including knockouts ("tüm 2026 Dünya Kupası fikstürü"). Minor factual drift but worth tightening; also "Grup aşamasından elemelere" reads oddly because the group stage *is* part of "elemeler" in casual Turkish usage. Patchable.

4. **MEDIUM (native / typo) — `nav.myLeagues` = "Liglerrim"** is a spelling error (double "r"). Correct is "Liglerim". Note the same string is rendered correctly ("Liglerim") in `leaguesPage.myLeagues`, so this is an isolated typo on a nav anchor. Patchable.

5. **MEDIUM (SEO) — `meta.tagline` is a verbatim duplicate of `hero.headlineLine1`.** Both are "2026 Dünya Kupası'nı maç başlamadan önce okuyun." The tagline (often used for OG / social / secondary slots) wastes its keyword real estate by repeating the H1 and carries no `tahminleri / yapay zeka / fikstür` term. Patchable.

6. **MEDIUM (SEO) — `meta.title` drops the secondary keyword.** Current "2026 Dünya Kupası Tahminleri & Yapay Zeka" (54 chars) is good and front-loads `Tahminleri`, but "Yapay Zeka" trails to nothing. The brief's growing AI cluster ("yapay zeka analizi") can be completed within budget. Optional, low-churn improvement.

7. **LOW (conversion/consistency) — primary/secondary CTA labels were reshuffled vs source.** `hero.cta` is now "48 Takımı Keşfet" (EN primary = "See AI Predictions"), and `hero.secondaryCta` is "Tahminleri Gör" (EN = "Top Contenders"). This is a defensible localization choice (the brief explicitly chose a Teams-first CTA), and "48 Takımı Keşfet" is a strong native CTA, so I am **not** patching it — flagging only so the team knows the primary action differs from EN and from the analytics labels.

8. **LOW (untranslated leftovers, mostly out of scope) — several non-home surfaces still contain English:** `oddsPage.heading/description/valueBetsDesc/fullOddsTable/disclaimer/howOddsWork/methodDecimalOdds*` etc., `formationsPage.selectTeam/formation/lineup/empty/autoFill/clear/aiSquadAnalysis/aiSquadDesc`, `auth.signOut` ("Sign Out"), `leaderboardPage.anonymous` ("Anonymous"), `pointsPage.action/coins/frequency/predictions/challenges/leaderboard/store`, `developersPage.heroTitle2` ("Intelligence API"). None of these are in the in-scope key set for this patch, but they should be queued for a follow-up translation pass — the odds page in particular is a fully-English page on a Turkish locale.

## Revised version (recommended edits)

- **Revised SEO title:** `2026 Dünya Kupası Tahminleri & Yapay Zeka Analizi | KickOracle` (60 chars — completes the "yapay zeka analizi" cluster; matches the tr.md brief recommendation)
- **Revised meta description:** unchanged — current 153-char version is excellent (front-loads `elemeleri`, `grupları`, `fikstürü`, hits `nerede, ne zaman`). Do not churn.
- **Revised H1 (hero.headlineLine1):** unchanged — "2026 Dünya Kupası'nı maç başlamadan önce okuyun." is a strong, native editorial H1 that also carries the head term. Keep.
- **Revised meta.tagline (de-duplicate from H1):** `Elemeler, gruplar, fikstür ve her maç için yapay zeka tahminleri.`
- **Revised H2s (home tool-cards / sections):**
  - `features.teamsDesc` (fix the A–H error): `Her milli takım için kadro uyumu, taktik profil ve yapay zeka tahminleri. 12 grubun tamamı, A'dan L'ye eksiksiz kapsanır.`
  - `features.matchesDesc` (scope to group stage, fix "elemelere" oddness): `Grup aşamasındaki her maç için yapay zeka galibiyet ihtimali tahminleri. Gruba, tarihe ve ev sahibi şehre göre filtreleyin.`
- **Rewritten weak sections (quote old → new):**
  - `nav.myLeagues`: "Liglerrim" → "Liglerim"
  - `meta.tagline`: "2026 Dünya Kupası'nı maç başlamadan önce okuyun." → "Elemeler, gruplar, fikstür ve her maç için yapay zeka tahminleri."
  - `predictionsPage.methodFifa` (OUT OF SCOPE — flag only): "FIFA Sıralaması (%40)" → should be "FIFA Sıralaması (%35)"
  - `predictionsPage.methodStability` (OUT OF SCOPE — flag only): "İstikrar ve Tanışıklık (%15)" → should be "İstikrar ve Tanışıklık (%20)"

## SEO checklist

- **Primary keyword (`2026 dünya kupası` / `... tahminleri`)** — PASS. Front-loaded in `meta.title`, `meta.description`, hero H1/H2, and most home cards. Natural, not forced.
- **Secondary keywords (`elemeleri` 14.8K, `nerede`/`ne zaman` 9.9K, `grupları`, `fikstür`, `yapay zeka`)** — PASS, strong. `elemeleri` opens the meta description and hero H2; `nerede/ne zaman` appear in description + `home.countdownDesc`; `grup/fikstür` well distributed.
- **Intent match** — PASS. Informational head intent (groups, schedule, who-wins) is served; the brief's Turkey-qualification angle is reflected in the prose register without inventing in-scope claims.
- **No keyword stuffing** — PASS. Density is healthy; "2026 Dünya Kupası" repeats across cards but reads naturally per-card.
- **title + meta + H1 + H2 + FAQ optimized** — MOSTLY PASS. title (minor improvement available), meta (excellent), H1 (excellent), H2/cards (good, two need factual fixes), FAQ (defined only in tr.md, not in JSON — the tr.md FAQ is well-optimized and targets `Türkiye D Grubu`, `gruptan çıkma`, `nerede düzenleniyor`).
- **tagline** — FAIL (duplicate of H1; fixed in patch).

## Native speaker review notes

- **"İstihbarat"** (used for "intelligence" across hero.title3, footer, cta) — register is correct for the editorial brand but a native editor should confirm it reads as "analysis/briefing platform," not "state intelligence agency." Carried over from the brief's own flagged item.
- **"kahvede, barda, tribünde"** (`hero.subtitle`) — excellent native adaptation of the EN "at the pub" line; keep. Confirms the writer localized rather than translated.
- **"Liglerrim" → "Liglerim"** — confirm the corrected single-r form (it already appears correctly elsewhere in the file).
- **"A'dan L'ye"** (proposed fix) — needs SEO/native confirmation that listing the group-letter range adds value; alternatively drop the range entirely ("12 grubun tamamı eksiksiz kapsanır").
- **"Tahmincisi"** (`nav.bracketPredictor` = "Parantez Tahmincisi") and "Parantez" for bracket — the brief flags "parantez" vs "turnuva tablosu/ağacı"; a native editor should confirm "parantez" is the most search-friendly term. Not patched (out of immediate concern, and the brief endorsed it).
- **Methodology weights** — needs a content-owner decision, not a language decision: align JSON to the source's 35/30/15/20. Flagged as top recommendation.
- **`hero.secondaryCta` "Tahminleri Gör" vs the analytics label "Top Contenders"** — confirm with product whether the reshuffled CTA labels are intentional before launch.
