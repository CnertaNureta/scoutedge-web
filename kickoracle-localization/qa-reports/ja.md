# QA Review: ja
- Overall score: 8.6/10
- Sub-scores: native 9/10 · SEO 8/10 · localization 9/10 · conversion 9/10 · factual 7/10 · compliance PASS

This page has already had a strong first SEO/localization pass. It reads like native Japanese football-media copy, not a translation, and the Japan-specific angles (日本代表 framing, 日本時間 conversion, independent/anti-advertiser trust signals) are woven into the right surfaces. Compliance is clean. The most important finding is a **factual weight mismatch on the predictions methodology** — but that key is OUT of the in-scope patch list, so it is flagged here for the owner to fix directly rather than patched. In-scope copy is good enough that only one low-risk patch is recommended; further churn would degrade, not improve.

## Main issues
(most important first)

1. **FACTUAL — prediction weights diverge from EN source (OUT OF SCOPE, flag for owner).** `predictionsPage.methodFifa` = 「FIFAランキング（40%）」 and `predictionsPage.methodStability` = 「安定性＆チーム理解度（15%）」. The English source is **FIFA Ranking (35%)** and **Stability & Familiarity (20%)** (chemistry 30%, morale 15%). JA reads 40 / 30 / 15 / 15 = 100%, so it self-sums, but it contradicts the source weights and the public-methodology promise that "重みは公開済み". A recent repo commit ("correct FAQ weights") touched this area; the home page weights now disagree with the EN canonical 35/30/15/20. **Not patchable here** (`predictionsPage.*` is not in the in-scope key list) — owner should reconcile JA `predictionsPage.methodFifa`/`methodStability` to 35% / 20% to match `en.json`, or update both locales together.
2. **FACTUAL (minor, OUT OF SCOPE) — `predictionsPage.methodFifa` etc. ship without the EN `*Desc` justification strings.** EN has `methodFifaDesc`…`methodStabilityDesc` ("Why 35%? …"). JA omits all four descriptions, so the Japanese reader sees percentages with no rationale — weakens the "transparent methodology" trust pillar that the page leans on. Out of scope to patch; note for owner.
3. **i18n COMPLETENESS (OUT OF SCOPE) — several user-visible strings are still raw English.** `predictionsPage.longShots` = "Dark Horses"; `oddsPage.heading` = "Win Probability Analysis", `oddsPage.description`, `fullOddsTable`, `bestOdds`, `decimalOdds`, `avgOdds`, `methodDecimalOdds`/`Desc`, `methodValueBets`/`Desc`, `methodImpliedProb`/`Desc`, `methodMarketMovement`/`Desc`; `leaderboardPage.anonymous` = "Anonymous"; `auth.signOut` = "Sign Out"; `formationsPage.selectTeam/formation/lineup/empty/autoFill/clear/aiSquadAnalysis/aiSquadDesc`; entire `chat.*`, `articleSubscribe.*`, `share.*`, `teamSchedule.*`, `playerIntel.*`, `pwa.*` blocks. None of these are in the in-scope key list, so they are not patched — but they are real gaps on the odds/predictions surfaces that a JA visitor will hit. Flag for owner.
4. **SEO (in-scope, low) — `hero.emailCaptureHeadline` is mildly keyword-padded.** Current: 「毎試合日にワールドカップ2026の無料予想をお届け。」 The inline email-capture micro-headline does not need the full head term; the strategy doc's own copy is the cleaner 「毎試合日に無料予想をお届け。」 The keyword already appears in meta.title, hero headline, and 6+ body keys, so this instance reads slightly stuffed. Borderline — left UNPATCHED to avoid churn, but noted.
5. **NATIVE (in-scope, low) — `trustStrip.aiPoweredDesc` is wordier than its sibling badges.** Current 41-char sentence 「ワールドカップ2026のデータでスカッドのケミストリーモデルを継続学習し、勝利確率を更新。」 vs the terse noun-phrase siblings (独立系: 「ファン主導で構築…」, 透明性: 「モデルの重みと…公開」). A trust badge should be scannable; the verb-chain 「継続学習し、…更新」 makes this one read like a sentence, not a badge. This is the single recommended patch.

## Revised version (recommended edits)
- **Revised SEO title:** (KEEP) 「サッカーワールドカップ2026 AI予想｜KickOracle」 — 31 full-width chars, within the 32 ceiling; leads with the 12,100-vol key form `サッカーワールドカップ2026` and front-loads the core money term `予想`. No change.
- **Revised meta description:** (KEEP) 「サッカーワールドカップ2026のAI予想・日程・グループ分析。日本代表を含む全48チームの勝利確率を毎日無料配信。開催日・選手レポートも網羅。」 — 71 full-width chars (within 80), dense with `予想`/`日程`/`グループ分析`/`日本代表`/`勝利確率`/`開催日` in natural sentence form (Yahoo Japan-friendly). No change.
- **Revised H1 (hero):** (KEEP) headlineLine1 「48チーム。104試合。」 + headlineLine2 「ワールドカップ2026の全試合をAI予想。毎日更新。」 — strong scale contrast, keyword + value prop + freshness. No change.
- **Revised H2s (home tool-cards / sections):** (KEEP ALL) `groupAnalysisTitle`「グループ分析」, `fullScheduleTitle`「全試合日程」, `countdownTitle`「カウントダウン」, `compareTeamsTitle`「チーム比較」, `blogTitle`「ブログ」 and their descriptions are well-localized, keyword-bearing (each Desc front-loads `ワールドカップ2026`/`サッカーワールドカップ2026`), and Japan-aware (group card names 日本代表の組, schedule/converter say 日本時間). No change.
- **Rewritten weak sections:**
  - `trustStrip.aiPoweredDesc` (the one recommended patch):
    - OLD: 「ワールドカップ2026のデータでスカッドのケミストリーモデルを継続学習し、勝利確率を更新。」
    - NEW: 「大会データで学習したスカッド・ケミストリーモデルが勝利確率を算出。」
    - Why: tighter (badge-scannable noun-phrase rhythm matching sibling badges), keeps the squad-chemistry + tournament-data claim faithful to EN ("Squad-chemistry models trained on tournament data"), drops the redundant year token (already saturated elsewhere) and the heavy verb chain.

## SEO checklist
- **Primary keyword** (`ワールドカップ2026 予想` / head `サッカーワールドカップ2026` 12.1K): PRESENT and front-loaded — meta.title, hero.headlineLine2, hero.description, and most home.*Desc keys. PASS.
- **Secondary keywords** (日本代表, グループ分析/グループステージ, 勝利確率, 日程, 全48チーム, パワーランキング, バックテスト): natural and well-distributed across trustStrip, home cards, features, FAQ (in ja.md). PASS.
- **Local search intent match** (Japan-team-first, AI/data credibility, 日本時間, Yahoo Japan dense sentence meta): strongly matched — 日本代表 elevated in group card + features + FAQ; converter called out as 日本時間. PASS.
- **No keyword stuffing:** mostly clean; one mild instance — `hero.emailCaptureHeadline` repeats the full head term unnecessarily. PASS with note (not patched to avoid churn).
- **title + meta + H1 + H2 + FAQ optimized:** title 31/32, meta 71/80, H1 keyword+value, H2 cards keyworded, FAQ (in ja.md) targets timezone/日本代表/refund/independence intents. PASS.

## Native speaker review notes
- **`読め` H1 (ja.md only, not in JSON):** the imperative editorial H1 in the strategy doc 「試合が始まる前に、読め。」 is NOT what shipped in the JSON (JSON hero uses 「48チーム。104試合。/ …AI予想。毎日更新。」). The shipped version is the safer, more conversion-oriented choice; no action needed, but note the doc and JSON diverge.
- **`雑音より、文脈を。`** (home.ctaHeadline / aboutPage heading) — confirmed clean, idiomatic rendering of "Narratives over noise". Keep.
- **`なんとなく強そう` (hero.description)** — excellent colloquial contrast device; reads native. Keep.
- **`広告まみれ` / `SNSの喧騒` (home.ctaBody)** — natural pejorative for the EN "coupons/forum clutter"; good de-calque. Keep.
- **オッズ usage — compliance-safe:** appears only in (a) `accuracyPage.intro` (Pinnacle closing-odds data comparison), (b) `nav.oddsComparison` rendered as the softer 「確率比較」, (c) `pricingTiers.scoutPass*` / `apiPlanTab` (Scout Pass = serious-bettors tier, explicitly allowed product direction). No betting CTA. `ブックメーカー` appears only as a negative ("提携はゼロ", "売らない") or in the Scout/data context. The single banned term 博彩 is absent. Compliance PASS.
- **`trustStrip.aiPoweredDesc` rewrite** — recommend a native editor confirm 「スカッド・ケミストリーモデル」 reads naturally with the nakaguro; alternative 「チーム連携モデル」 if house style prefers native over borrowed ケミストリー.
- **Needs SEO validation:** keyword brief volumes are null for `予想`-suffixed terms (only related head terms have volumes). The `予想`-first strategy is sound on intent grounds but is not volume-confirmed from the supplied brief — flag for a live Semrush/Ahrefs check on 「ワールドカップ2026 予想」 and 「サッカー 試合予想 AI」 before committing more pages to it.
- **OUT-OF-SCOPE owner action (highest priority):** reconcile `predictionsPage.methodFifa` (40%→35%) and `methodStability` (15%→20%) to the EN source, and consider porting the four `method*Desc` rationale strings + translating the raw-English `oddsPage`/`formationsPage`/`chat` blocks. These are not in the in-scope key set and were intentionally not patched.
