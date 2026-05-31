# QA Review: pt
- Overall score: 8.6/10
- Sub-scores: native 9/10 · SEO 9/10 · localization 9/10 · conversion 8/10 · factual 7/10 · compliance PASS

This page has clearly been through a strong first localization pass. It is genuinely rewritten for the Brazilian fan, not translated: `palpites`, `entrosamento`, `torcedor`, `torcer às cegas`, `achismo`, `sem enrolação`, and `Do Brasil à Arábia Saudita` all read like native football-press copy. The meta layer is keyword-dense and front-loads the 201K head term. Because the copy is already this strong, this second pass is deliberately surgical: 2 patches, not a rewrite.

## Main issues
(most important first)

1. **DUPLICATE CTA bug (in scope — patched).** `hero.secondaryCta` AND `hero.ctaTertiary` both render "Favoritos ao Título". The English `ctaTertiary` is "Explore All 48 Teams" — that navigation path and its high-value "seleções" anchor are lost, and two visible hero buttons show identical text. Fixed by restoring `ctaTertiary` → "Explorar as 48 Seleções".

2. **Methodology weights are factually WRONG vs source (OUT of patch scope — flag only).** `predictionsPage.methodFifa` = "Ranking FIFA (40%)" and `predictionsPage.methodStability` = "(15%)". The English source and this locale's own strategy doc (`pt.md`, FAQ P2) both say **FIFA 35% / Stability 20%**. The PT page's FAQ also says 35%/20%, so the page now contradicts itself. The recent commit "correct FAQ weights" appears to have missed this surface. `predictionsPage.*` is not in the allowed patch-key list, so it is not in `patches-v2/pt.json` — eng must fix `methodFifa` → "Ranking FIFA (35%)" and `methodStability` → "Estabilidade e Familiaridade (20%)" directly. This is the single most important correctness item on the page.

3. **`meta.title` drops the brand (in scope — patched).** Current title (44 chars) is excellent for intent (front-loads "Copa do Mundo 2026" + "Palpites" + "Grupos" + "IA") but omits "KickOracle". At 44 chars there is ample room. Adding "| KickOracle" (→ 57 chars, still ≤60) recovers branded-CTR and SERP recognition with zero intent cost.

4. **`sorteio` (60.5K vol — the 2nd-highest related term) is entirely absent (recommendation only — NOT patched).** No in-scope key maps to "the draw" without inventing a feature, and `meta.description` is already at 147/155 chars and well-optimized. Do NOT stuff it. Recommend a dedicated `/pt/sorteio-copa-do-mundo-2026` page (draw recap + how the 12 groups were formed, internally linking to "Grupos da Copa 2026"). This is a content-roadmap item, out of scope for a JSON copy patch.

5. **Tagline grammar — native-review item (NOT patched).** `meta.tagline` = "Leia a partida ANTES de ela acontecer." The construction "antes de ela acontecer" is grammatically defensible but reads slightly stiff; many natives prefer "antes que ela aconteça" or rephrasing around "o jogo". Because this is a deliberate brand H1 (it is also `hero` H1 via the strategy doc), I am not churning it — flag for a native editor A/B rather than a forced edit.

## Revised version (recommended edits)

- **Revised SEO title:** `Copa do Mundo 2026: Palpites e Grupos com IA | KickOracle` (57 chars)
- **Revised meta description:** No change recommended. Current value is strong (147/155 chars; hits copa do mundo 2026, grupos, eliminatórias 33K, calendário, palpites, 48 seleções, probabilidade de título, Grátis).
- **Revised H1 (hero):** No change to `meta.tagline`/H1 "Leia a partida ANTES de ela acontecer." beyond the native-review note above. `hero.headlineLine1` ("Copa do Mundo 2026: 48 seleções, 104 jogos.") and `headlineLine2` ("Palpites com IA para cada jogo, atualizados todo dia.") are strong — keep.
- **Revised H2s (home tool-cards / sections):** No changes. These are already SEO-tuned to the brief:
  - `home.groupAnalysisTitle` = "Grupos da Copa 2026" — nails "grupos copa do mundo 2026" (49.5K). Keep.
  - `home.countdownTitle` = "Quando Começa a Copa 2026" — nails "quando começa a copa do mundo 2026" (6.6K question). Keep.
  - `home.fullScheduleTitle` = "Calendário Completo" + desc mentioning eliminatórias. Keep.
- **Rewritten weak sections (quote old → new):**
  - `hero.ctaTertiary`: ~~"Favoritos ao Título"~~ → **"Explorar as 48 Seleções"** (removes duplicate with `secondaryCta`; restores the lost "explore all teams" intent + "seleções" anchor).
  - `meta.title`: ~~"Copa do Mundo 2026: Palpites e Grupos com IA"~~ → **"Copa do Mundo 2026: Palpites e Grupos com IA | KickOracle"** (adds brand within 60-char limit).

No other in-scope strings are rewritten — they are already at native-marketing quality, and churning them would add risk without value.

## SEO checklist
- **Primary kw front-loaded:** PASS — "Copa do Mundo 2026" opens both title and description; head term volume 201K (BR).
- **Secondary kws natural:** PASS — grupos (49.5K), eliminatórias (33.1K), calendário, palpites all appear naturally in meta + home cards. "quando começa" question targeted via countdown card.
- **Intent match:** PASS — informational + transactional blend matches BR tournament-approach search behavior; "palpites" (BR-native) leads over the formal "previsões"; hexa/Brazil emotional angle present in strategy FAQ.
- **No keyword stuffing:** PASS — density is high but reads naturally; no robotic repetition. (Held the line by NOT forcing "sorteio".)
- **Title optimized:** PASS after patch (brand added; ≤60).
- **Meta optimized:** PASS — 147/155, dense, ends on "Grátis." hook.
- **H1 optimized:** PASS — editorial + the 48/104 + palpites facts carried in headline lines.
- **H2 optimized:** PASS — tool-card titles map to real high-volume queries (grupos, quando começa, calendário, comparar seleções).
- **FAQ optimized:** PARTIAL — the `pt.md` FAQ is excellent (mirrors "O Brasil tem chance de ser hexacampeão?", "Quando a Copa começa?") BUT it is not represented in the in-scope JSON keys, and the JSON's only methodology-weight surface (`predictionsPage`) contradicts the FAQ's 35/30/15/20 split. Fix the weights (issue #2) so FAQ and page agree.

## Native speaker review notes
- **"antes de ela acontecer"** (tagline) — confirm vs "antes que ela aconteça"; deliberate brand line, left unchanged. Native A/B suggested.
- **"Explorar as 48 Seleções"** (new ctaTertiary) — confirm it is preferred over "Ver as 48 Seleções"; "explorar" matches the English "explore" and reads native.
- **"entrosamento"** — confirmed correct BR football term for "chemistry"; resonates in marketing register. Keep.
- **"Análise do Dia"** for Daily Briefing — native PT-BR; the strategy doc notes "Informe Diário"/"Boletim Diário" as gravitas alternatives for the more analytical reader. Optional A/B, not required.
- **"Garanta o seu →"** (urgency strip) — natural BR e-commerce CTA; implies scarcity, fits the price-rise strip. Keep.
- **PT-PT divergence (needs-SEO-validation):** copy is correctly PT-BR. If Portugal is split into its own locale later: elenco→plantel, gol→golo, torcedor→adepto, palpites→prognósticos, and reduce Brasileirão emphasis. Not actioned here (BR is primary).
- **Content gap (needs-SEO-validation):** "sorteio da copa do mundo 2026" (60.5K) and "eliminatórias" deep pages are the biggest untapped BR volume — recommend dedicated pages; do not force into homepage meta.

## Compliance
PASS. No gambling-affiliate framing. The platform is positioned as independent analysis ("Sem vínculo com ligas, clubes ou casas de apostas"; "Sem achismo. Com metodologia."). "casas de apostas" / "propaganda de apostas" appear only in the negative (what KickOracle is NOT). The banned CN term "博彩" is irrelevant to this locale and absent (verified). No invented compliance claims.
