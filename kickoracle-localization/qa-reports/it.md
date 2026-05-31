# QA Review: it
- Overall score: 7/10
- Sub-scores: native 9/10 · SEO 8/10 · localization 9/10 · conversion 8/10 · factual 5/10 · compliance PASS

## Main issues

1. **CRITICAL — factual: the page repeatedly promises "qualifier" data the product does not have.** The first SEO pass over-fitted to the highest-volume keyword (`qualificazioni mondiali 2026`, 90.5K) and injected qualifier (qualifying-stage) promises across the homepage. The product covers the **finals** — the 48 already-qualified nations and the 104 tournament matches (June 11–July 19, 2026). Qualifying concluded in March 2026; KickOracle has no qualifier calendar, no qualifier standings, no qualifier fixtures. Offending strings:
   - `home.fullScheduleDesc`: "Calendario completo **delle qualificazioni** e del torneo" → product has no qualifier calendar.
   - `features.matchesDesc`: "ogni gara **delle qualificazioni** e del torneo" → only tournament fixtures exist.
   - `features.powerRankingsDesc`: "oltre alla **classifica delle qualificazioni**" → invented dataset.
   - `hero.description` / `hero.subtitle`: "**Classifica delle qualificazioni**" presented as a headline feature → misrepresents coverage.
   - `home.ctaBody`: "classifica delle qualificazioni, gironi…" → same invented feature.
   - `home.compareTeamsDesc`: "**chi si qualifica** e chi passa il turno" → the 48 teams are *already* qualified; the comparison is about who advances from groups / wins ties, not who qualifies.
   This is not tolerated puffery (like rounded accuracy stats) — it is a coverage claim that would mislead Italian users who land precisely because they searched "qualificazioni" (driven by Italy's elimination). It must be corrected while preserving the ranking value of the term.

2. **HIGH — SEO/intent: the keyword is right, the framing is wrong.** Italians DO search `qualificazioni mondiali 2026` (90.5K > `mondiali 2026` 60.5K) — largely *because* Italy failed to qualify, which is the brief's whole tonal frame. So the term belongs in `meta.title`/H1 as the phrase users type. But the page should resolve that intent honestly: "the qualifiers are over, here are the 48 who made it + the tournament." Keep the term as a head match in title/meta and H1; drop the body claims that imply a live qualifier product. Net SEO impact of the fix is neutral-to-positive (title/H1 retain the term; bounce risk from mismatched intent drops).

3. **MEDIUM — the Italy-absence angle (the brief's single biggest local lever) is invisible on the homepage.** `it.md` rightly identifies "come seguire i Mondiali 2026 senza l'Italia" / "seconda nazionale" as unique Italian long-tail intent, and bakes it into the FAQ. But none of that reaches the in-scope homepage keys. The hero/CTA read like a generic localized page, not one written for a frustrated, tactically-sophisticated audience watching without the Azzurri. A light touch in one hero/CTA line would lift localization from "very good translation-plus" to "unmistakably for this market."

4. **MEDIUM — `oddsPage` and several app surfaces are still in English** (`oddsPage.heading`, `.description`, `valueBetsDesc`, `fullOddsTable`, `bestOdds`, `howOddsWork`, `disclaimer`, `methodDecimalOdds*`, plus `formationsPage.selectTeam/formation/lineup/...`, `pointsPage.action/coins/...`, `leaderboardPage.anonymous`, `auth.signOut`, `chat.*`, `pwa.*`, `teamSchedule.*`). These are out of the in-scope key list for this patch, but should be flagged for a separate pass — leaving the odds page fully English is jarring next to otherwise-native copy.

5. **LOW — `methodFifa` weight drift.** IT `predictionsPage.methodFifa` = "Ranking FIFA (**40%**)" and `methodStability` = "(**15%**)"; EN source = FIFA 35% / Stability 20%. Out of homepage scope, but the weights are factual claims and should match the source (totals still 100%, so likely a stale edit). Flag for the methodology owner.

## Revised version (recommended edits)

- **Revised SEO title:** `Qualificazioni Mondiali 2026: classifica e pronostici AI`
  (56 chars; keeps the 90.5K head term as the searched phrase. Honest at title level — the deception lived in body feature-promises, not in matching the query.)

- **Revised meta description:** `Pronostici AI, classifica dei gironi e calendario completo per le 104 partite e 48 nazionali dei Mondiali 2026. Indipendente, aggiornato ogni giorno.`
  (149 chars. Replaces the false "calendario qualificazioni" promise with "classifica dei gironi + calendario completo" — both things the product actually has — while keeping `Mondiali 2026`, `48 nazionali`, `104 partite`, `pronostici AI`, `classifica`, `calendario`.)

- **Revised H1 (hero.headlineLine1 / headlineLine2):**
  - `headlineLine1`: `Mondiali 2026: classifica dei gironi e calendario.` (keeps `classifica`/`calendario` high-volume terms, drops the qualifier falsehood)
  - `headlineLine2`: `Più i pronostici AI delle 104 partite, ogni giorno.` (unchanged — already strong)
  - Keep `hero.title3` reframed from `QUALIFICAZIONI E PRONOSTICI` → `ANALISI E PRONOSTICI` (the on-art H1 should not promise qualifiers).

- **Revised H2s (home tool-cards / sections):**
  - `home.fullScheduleDesc` (Calendario completo): drop "delle qualificazioni"; lead with venue/date/host-city utility for the 104 tournament matches.
  - `home.groupAnalysisDesc` (Analisi gironi): already good; keep "classifiche … probabilità di qualificazione" — here "qualificazione" correctly means *advancing from the group*, which is accurate. Minor: tighten to "probabilità di passaggio del turno" to avoid echoing the qualifier confusion.
  - `home.compareTeamsDesc` (Confronto nazionali): "chi si qualifica" → "chi passa il turno / chi va avanti".
  - `home.blogDesc` (Blog): drop "guide alle qualificazioni"; keep tournament guides.
  - `features.matchesDesc`: drop "delle qualificazioni".
  - `features.powerRankingsDesc`: drop "oltre alla classifica delle qualificazioni".

- **Rewritten weak sections (quote old → new):**
  - `hero.description`
    OLD: `48 nazionali, 104 partite. Classifica delle qualificazioni, calendario completo, gironi, indici di affiatamento e pronostici sulla probabilità di vittoria per ogni squadra qualificata ai Mondiali 2026 — USA, Canada, Messico. La probabilità che puoi discutere al bar.`
    NEW: `48 nazionali, 104 partite. Calendario completo, classifica dei gironi, indici di affiatamento e pronostici sulla probabilità di vittoria per ogni nazionale qualificata ai Mondiali 2026 — USA, Canada, Messico. La probabilità che puoi discutere al bar.`
  - `hero.subtitle`
    OLD: `Classifica delle qualificazioni, calendario completo e pronostici AI per ogni partita dei Mondiali 2026. Costruito da analisti che amano il calcio sul serio.`
    NEW: `Le qualificazioni sono finite: ecco le 48 che ce l'hanno fatta. Calendario, classifica dei gironi e pronostici AI per ogni partita dei Mondiali 2026. Costruito da analisti che amano il calcio sul serio.` (also lands the Italy-absence/"who made it" frame)
  - `home.ctaBody`
    OLD: `KickOracle v1 si concentra su ciò che conta davvero dei Mondiali 2026: classifica delle qualificazioni, gironi, identità delle squadre e contesto delle partite — senza forum rumorosi, notifiche inutili o abbonamenti che bloccano ogni passo.`
    NEW: `KickOracle v1 si concentra su ciò che conta davvero dei Mondiali 2026: gironi, classifiche, identità delle squadre e contesto delle partite — senza forum rumorosi, notifiche inutili o abbonamenti che bloccano ogni passo.`
  - `features.matchesDesc`
    OLD: `Calendario completo: ogni gara delle qualificazioni e del torneo con pronostico AI sulla probabilità di vittoria. Filtra per girone, data o città ospitante.`
    NEW: `Calendario completo: ogni gara del torneo con pronostico AI sulla probabilità di vittoria. Filtra per girone, data o città ospitante.`
  - `features.powerRankingsDesc`
    OLD: `Classifica AI che combina forma, affiatamento e profondità della rosa, oltre alla classifica delle qualificazioni. Aggiornata in tempo reale durante il torneo.`
    NEW: `Classifica AI che combina ranking FIFA, forma, affiatamento e profondità della rosa. Aggiornata in tempo reale durante il torneo.`

## SEO checklist

- **Primary kw (`qualificazioni mondiali 2026` 90.5K / `mondiali 2026` 60.5K):** PRESENT & front-loaded — `meta.title` leads with "Qualificazioni Mondiali 2026", H1 carries `Mondiali 2026` + `classifica`/`calendario`. Strong head-term capture. ✅ (keep)
- **Secondary kw (`...partite` 40.5K, `...classifica` 22.2K, `...calendario` 18.1K):** PRESENT and natural — `classifica`, `calendario`, `partite`, `gironi` all woven into meta/hero/tool-cards. Excellent use of the brief. ✅
- **Intent match:** PARTIAL → after fix, GOOD. Pre-fix the page answers the "qualifiers" query with a *promise of qualifier data it lacks* (mismatch → bounce/trust risk). Post-fix it resolves the query honestly ("qualifiers done → here are the 48 + the tournament"), which is exactly what an Italian post-elimination searcher wants. ⚠️→✅
- **No keyword stuffing:** Borderline. "classifica delle qualificazioni" / "qualificazioni" appears in title, tagline, hero ×2, ctaBody, 4 tool-cards, 2 features — that density reads as keyword-forcing AND is factually wrong. The fix removes the false instances and keeps the term where it's truthful (title/H1). ⚠️→✅
- **title+meta+H1+H2+FAQ optimized:** title ✅ (56≤60), meta ✅ (149≤155), H1 ✅, H2/tool-cards ✅ after dropping qualifier claims, FAQ ✅ (the `it.md` FAQ is excellent and on-intent — but lives outside the JSON; ensure it ships).

## Native speaker review notes

- **Register & fluency are genuinely native (9/10).** `affiatamento della rosa`, `sostanza oltre il clamore`, `la probabilità che puoi discutere al bar`, `niente fuffa`, `chi legge meglio il torneo?` are idiomatic Gazzetta/Sky-register Italian, not translationese. No artifacts.
- **`qualificazioni` semantics — the load-bearing term to validate.** In Italian football, *qualificazioni* = the qualifying competition (now over); *qualificazione* (singular, in-group context) can mean advancing from the group. The current copy blurs the two. A native editor should confirm the proposed split: keep `qualificazioni` only as the SEO phrase in title/H1; use `passaggio del turno` / `chi passa il turno` / `chi va avanti` for group advancement.
- **`probabilità di qualificazione` (home.groupAnalysisDesc):** acceptable (means "odds of advancing from the group") but sits awkwardly next to the head term. Consider `probabilità di passaggio del turno` for disambiguation. Native confirm.
- **Italy-absence frame:** `it.md` nails it in FAQ ("Azzurra fuori per la terza volta di fila", "seconda nazionale"). Recommend surfacing one line of it in `hero.subtitle` (done in the revision above) — confirm the tone doesn't read as rubbing salt in the wound; `it.md` author already flagged this for native sign-off (item 6 of their list).
- **`Basato sull'AI` vs `Basato sull'IA`:** the page mixes `AI` (hero, features, trustStrip) and `IA` (predictionsPage, bracketPage, footer copyright). Both are used in Italian, but pick one for brand consistency. `AI` is fine and trendy; just be consistent. Out of homepage scope but worth a global note.
- **Out-of-scope but flag for follow-up:** `oddsPage` and app-tool surfaces still English (issue 4); `methodFifa` weight drift 40/15 vs source 35/20 (issue 5).
