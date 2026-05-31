# QA Review: zh
- Overall score: 8.6/10
- Sub-scores: native 9/10 · SEO 9/10 · localization 9/10 · conversion 8/10 · factual 7/10 · compliance PASS

This page has clearly been through a strong first optimization pass. The copy reads as Chinese-first (not translated), the SEO clusters are well covered for a no-Semrush-data locale, and compliance is clean. The second round is therefore deliberately small: 3 patches that fix one genuine UX/conversion defect, one weak brand line, and one terminology inconsistency the localization doc itself flags. Everything else is left intact — it does not need churning.

## Main issues

1. **(HIGH — conversion/UX) Duplicate hero CTA.** `hero.cta` is localized as "探索全部48强球队", which is **identical** to `hero.ctaTertiary` ("探索全部48强球队"). In English these are distinct: `cta` = "See AI Predictions", `ctaTertiary` = "Explore All 48 Teams". The result is two hero buttons with the same label, and the *primary* CTA no longer points at the core product (AI predictions) or carries the primary keyword 预测. This wastes the most valuable button on the page. Fix: make the primary CTA prediction-oriented.

2. **(MEDIUM — factual consistency, OUT OF PATCH SCOPE) Methodology weights contradict the source.** `predictionsPage.methodFifa` = "FIFA排名 (40%)" and `methodStability` = "稳定性与默契度 (15%)". The English source (`predictionsPage`) is FIFA **35%** / Stability **20%**; the localization doc's own FAQ (`zh.md` Q5/A5) also says **35% / 20%**. So three sources disagree, and zh.json is the outlier. Both versions sum to 100%, so this reads as a real data divergence, not a rounding artifact. `methodFifa`/`methodStability` are **not in the in-scope key list**, so no patch is emitted — flagging for the owner to reconcile zh.json against en.json (the EN numbers are canonical per product truth). Note: recent commit "correct FAQ weights" fixed FAQ but left these page strings at 40/15.

3. **(MEDIUM — brand) `hero.title3` undersells the product.** The stacked hero title reads 2026 / 世界杯 / "AI预测站". EN third line is "INTELLIGENCE" and product truth positions this as an *intelligence* platform (情报), not just a prediction widget. "预测站" reads like a small tool/site. "AI情报站" keeps the punch, matches the EN intent, and is consistent with the rest of the page (which already uses 情报 heavily: `cta.title` 完整情报, `ctaHeadline` 深度情报).

4. **(LOW — terminology consistency) `home.ctaBody` reintroduces 叙事.** `home.ctaHeadline` was correctly migrated to "深度情报，而不是赛事噪音", but `home.ctaBody` still says "专注于最重要的赛事**叙事**". The localization doc (`zh.md`, Terms to AVOID) explicitly flags 叙事 as unnatural in a football product context and prescribes 深度解读/深度分析/深度情报. Minor, but it's an internal inconsistency the doc itself calls out.

5. **(LOW — note only, no change) `trustStrip.aiPowered` generalization.** EN label "AI predictions" + desc "Squad-chemistry models trained on tournament data" became "AI驱动分析" + "AI胜率模型基于历届世界杯赛事数据训练，逐场输出夺冠与出线概率". The ZH drops the *squad-chemistry* specificity in the label area but adds value (逐场输出夺冠与出线概率). Acceptable — chemistry is surfaced elsewhere (features, methodology). Left as-is.

## Revised version (recommended edits)

- **Revised SEO title:** (KEEP) `2026世界杯AI预测·赛程分组夺冠胜率｜KickOracle` — 31 chars, within the ≤32 zh limit, primary keyword front-loaded, covers 赛程/分组/夺冠/胜率. No change.
- **Revised meta description:** (KEEP) `2026世界杯AI预测：48强赛程、小组分组出线概率、夺冠热门胜率分析。每日战报免费订阅，北京时间赛程速查。美加墨6月11日开幕，104场全解析。` — 73 chars (≤80), keyword-rich, "北京时间赛程速查" is a smart local hook. No change.
- **Revised H1:** (KEEP) `赛前读懂每一场比赛` — confident, editorial, native. Best line on the page. No change.
- **Revised H2s (home tool-cards / sections):** (KEEP all) `小组赛分析` / `完整赛程表` / `开幕倒计时` / `球队对比` / `深度文章` and `深度情报，而不是赛事噪音` are all strong and keyword-appropriate. No change.
- **Rewritten weak sections (quote old → new):**
  - `hero.cta`: `探索全部48强球队` → `查看AI预测`  *(restores EN intent "See AI Predictions", removes duplication with ctaTertiary, front-loads 预测 keyword on the primary button)*
  - `hero.title3`: `AI预测站` → `AI情报站`  *(intelligence positioning, matches EN "INTELLIGENCE", consistent with 情报 usage across the page)*
  - `home.ctaBody`: `KickOracle专注于最重要的赛事叙事：球队特质、球员信号与赛程背景，没有论坛噪音，没有广告打扰，没有订阅套路。` → `KickOracle专注于最重要的赛事看点：球队特质、球员信号与赛程背景的深度解读，没有论坛噪音，没有广告打扰，没有订阅套路。`  *(removes 叙事 per the localization doc's own avoid-list; 看点 + 深度解读 is native football register)*

## SEO checklist

- **Primary kw (2026世界杯预测 / 世界杯AI预测):** PASS — front-loaded in `meta.title` ("2026世界杯AI预测…") and `hero.headlineLine2` ("2026世界杯AI胜率预测…"). After patch, also on the primary hero button (查看AI预测).
- **Secondary kw (赛程/分组/出线/夺冠/胜率/48强/阵容):** PASS — densely and naturally covered across meta, hero, tool-cards, features. 北京时间 added for local schedule intent (strong CN/SG/MY signal).
- **Intent match (informational-dominant per keyword brief + zh.md):** PASS — copy leads with analysis/prediction/schedule, never foregrounds transactional intent. Aligns with the brief's "informational dominant" guidance.
- **No keyword stuffing:** PASS — 预测/胜率/赛程 repeat but each instance reads naturally; no comma-stuffed keyword lists. `hero.subtitle` and `meta.description` stay sentence-like.
- **title + meta + H1 + H2 + FAQ optimized:** PASS for title/meta/H1/H2. FAQ lives in `zh.md` (not in JSON) and is well-structured for Baidu/Google-SG question intent ("准确率有多高", "是…平台吗"). Note: FAQ weights in `zh.md` (35/30/15/20) are correct vs the JSON page strings (40/30/15/15) — see Main issue #2.

## Native speaker review notes

- **`hero.title3` "AI情报站" (patched):** Confirm 情报站 reads as "intelligence hub" and not surveillance-tinged in a sports context. In CN sports media (虎扑/腾讯体育) 情报 is standard for scouting/intel, so this should be safe — flag for native confirmation anyway.
- **`盘口分析` (nav.oddsComparison):** Compliant substitute, reads as analytical not wagering. Already validated in zh.md; keep. Confirm a mainland reader does not read 盘口 as transactional — register here is analytical (paired with 分析).
- **`战报` / `实力榜` / `套路` / `黑马`:** All native, high-resonance football/internet register. No change. (These are the reason native fluency scores 9.)
- **`看点` (proposed in `home.ctaBody`):** Standard CN sports-media word for "the things worth watching"; reads more natural than 叙事. Confirm tone fits the slightly combative brand voice (it does — it's neutral-positive).
- **needs-SEO-validation:** Keyword brief is `coverage: websearch_fallback` with null volumes (no Baidu Index access). All volume/priority assumptions are WebSearch-sourced and should be validated against Baidu Index before any further keyword-driven rewrites. Do not over-index on assumed volumes.
- **SG/MY register:** One file serves mainland + SG + MY. Current copy is mainland-standard 简体; no SG/MY-specific colloquialisms used, which is the safe choice. If SG/MY conversion underperforms, consider a separate register pass (per zh.md note #8) — not needed for this round.
- **OUT-OF-SCOPE factual flag:** Reconcile `predictionsPage.methodFifa`/`methodStability` in zh.json to the canonical EN 35%/20% (these keys are outside the patch allow-list).
