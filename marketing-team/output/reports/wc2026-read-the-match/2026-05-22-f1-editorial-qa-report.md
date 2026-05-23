# F1 Editorial QA Report — WC2026 Read-the-Match Sprint (2026-05-22 deliverables)

**Reviewer:** F1 / editorial QA
**Reviewed:** 2026-05-22 sprint outputs — 10 deliverable groups, ~30 files
**Standards applied:** `marketing-team/CLAUDE.md` §5 · `context/SOUL.md` · `brand-context/voice-profile.md` · `brand-context/samples.md` · `brand-context/positioning.md`
**Mode:** Review only — no source files were modified.

---

## 1. Executive verdict

| # | Deliverable | Compliance | Voice | Structure | Consistency | Verdict |
|---|---|---|---|---|---|---|
| 1 | A2 · `2026-05-22-methodology-page.md` | PASS | PASS | PASS | WARN | **ship with edits** |
| 2 | A3+A4 · `2026-05-22-A3-A4-spec.md` | PASS | PASS (light) | PASS | PASS | **ship** |
| 3 | C1 list · `2026-05-22-journalist-target-list.md` | PASS | PASS (light) | PASS | PASS | **ship** |
| 4 | C1 pitches · `2026-05-22-journalist-pitches-20.md` | PASS | WARN | PASS | PASS | **ship with edits** |
| 5 | E1 · `2026-05-22-pricing-ab-variants.md` | PASS | PASS | PASS | WARN | **ship with edits** |
| 6 | P0-11 SEO · `2026-05-22-seo-quickwins-spec.md` | PASS | PASS (light) | PASS | PASS | **ship** |
| 7 | P0-18 Peec · `2026-05-22-peec-ai-seed-queries.md` | PASS | PASS (light) | PASS | PASS | **ship** |
| 8 | P0-19 GA4 · `2026-05-22-ga4-instrumentation-spec.md` | PASS | PASS (light) | PASS | PASS | **ship** |
| 9 | P0-20/21 AMA · `2026-05-22-ama-package.md` | PASS | PASS | PASS | FAIL | **ship with edits** |
| 10 | B2 teams (8 files) · `teams/2026-05-22-{8 nations}.md` | PASS | PASS | PASS | WARN | **ship with edits** |
| 11 | B1 PSEO (12 files + keyword-map) · `pseo/2026-05-22-pseo-*.md` | PASS | PASS | PASS | PASS | **ship** |

**Totals: 7 ship · 4 ship with edits · 0 block.** No CRITICAL compliance failures. No banned-CN token in any user-visible string (every `博彩` instance is in a backtick'd meta-reference, allowed). The four "ship with edits" entries are gated on a single cross-file data lock (hit-rate / Brier / Issue number) and a handful of localised copy fixes.

---

## 2. Per-file findings

### 2.1 A2 — methodology page (`content/wc2026-read-the-match/2026-05-22-methodology-page.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **HIGH** | line 19 | Headline "62% on international fixtures and 53% on club football *as of publication*" is stated as a live, published number with no `[stat-verify]` or `[CONFIRM]` flag. Every other deliverable that touches the hit-rate (AMA Q1, pricing Variant B, seed-queries doc, PSEO-01) either flags it as TBD, uses a fallback, or points to a homepage tile that doesn't yet show this number. If 62%/53% are not actually live on the homepage `Hit rate · 30d` tile on publish day, this is a credibility-killer because the doc says it *is*. | Either (a) confirm the number is wired and the homepage tile is live before this page ships, or (b) add `[stat-verify: 62% int'l / 53% club — confirm vs live Hit rate · 30d tile]` next to each of the four occurrences (line 19, line 25, line 120, frontmatter description line 3). |
| **HIGH** | line 93 | "The model's rolling Brier on international football is **0.19**, against a baseline of **0.25**" — these numbers also have no `[stat-verify]`. AMA Q1 and the AMA modmail cite **0.198** (Euro 2024) and **0.211** (Copa 2024) — close but different framing (rolling vs tournament-specific backtests). Risk: a journalist reads both and asks why the same model has two different Brier numbers. | Pick one canonical phrasing. Recommended: methodology states the rolling number (`0.19`) AND lists the backtest tournament numbers (`0.198 Euro 2024 · 0.211 Copa 2024`) so AMA Q1 can cite the same numbers from the same source. Add `[stat-verify]` until the data-analyst confirms. |
| **MEDIUM** | line 87 | "The most-shared post-match teardown the desk published last cycle was titled *We were wrong about Morocco*." Reads as if this is a real published asset — there is no link, no date, no reference elsewhere in the sprint output. If this teardown does not exist as a real URL, the line is an invented proof point. | Either link to the real `/blog/we-were-wrong-about-morocco` post, or rephrase as a forward-looking commitment: "When we are wrong, we publish the teardown under the *Where we were wrong* tag — see the 2026 cycle as it lands." |
| **MEDIUM** | line 110 | Byline `M. Ribeiro · Lead Analyst, KickOracle desk` — B2 team previews all sign `By M. Ribeiro · KickOracle desk` (no "Lead Analyst" title). The author identity is otherwise consistent across the sprint; the title vs no-title split is a small editorial decision worth locking. | Decide once: either drop "Lead Analyst" here, or add it to the B2 bylines. Either is fine — be consistent. |
| **LOW** | line 13 | `ISSUE 01 · METHODOLOGY · KICKORACLE DESK`. The pricing E1 variant A and the legacy team-preview-argentina draft both use **ISSUE 15**. See §3 cross-file inconsistencies. | Treat methodology as "Issue 01" of a methodology series, OR align with the campaign-wide Issue 15 frame. Whichever; pick one. |
| **LOW** | line 107 | Two CTAs after the body — "Build your bracket" + "Subscribe to the daily briefing". Both on-spec. Good. | No fix. |

**Structural checks (PASS):**
- Body word count: 1,472 words (within 1,300–1,700 target).
- Frontmatter complete (title, description, slug, canonical, schema).
- M. Ribeiro byline present.
- `ISSUE NN` eyebrow present.
- CTAs to `/bracket` and newsletter present.

---

### 2.2 A3 + A4 — consensus strip & share card (`ads/wc2026-read-the-match/2026-05-22-A3-A4-spec.md`)

Engineering/copy spec — light voice rules apply. The copy slots inside it (microcopy variants V1–V5, tooltip variants, footer variants F1–F3, share-text templates X1–X3 and W1–W3) are user-facing and were voice-checked.

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **LOW** | line 70 | V5 caption: "The market is the floor." Crisp — but reads as confident-vs-bookmaker framing that brushes against the "intelligent fan companion" / Path A guardrail. Probably fine; flagging for founder. | No fix unless founder feels the line is too gambler-adjacent. |
| **LOW** | line 244 | F3 footer: `48 TEAMS. 10,000 SIMS. ONE BRACKET. KICKORACLE.COM` — proof-point stacking is on-voice, but reads slightly closer to "stat slogan" than to the editorial-magazine tone of F1/F2. As an A/B variant this is intentional; just noting it. | No fix. |

**Voice + compliance (PASS):**
- No `博彩` in any localized string (handled via the localization flags block at line 152).
- No exclamation marks in microcopy or footer copy.
- All headlines sentence-case.
- Em-dash usage on-spec.
- "AT THE PUB" localization flag for `zh` correctly handled (drops the pub line, uses `读懂比赛`).

**Structure (PASS):**
- Brand tokens table at line 14, sourced from `tailwind.config.ts` — clean.
- 13 testable acceptance criteria each on A3 and A4.
- Three open founder decisions clearly stated at line 340.

---

### 2.3 C1 list — journalist target list (`research/wc2026-read-the-match/2026-05-22-journalist-target-list.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **LOW** | bucket E header | "Bucket E — Independent Substack soccer writers, ≥10K subs (4)" — all 4 names are placeholders. Bucket A and B carry 3 named + 2 placeholders each; bucket E is 0 named + 4 placeholders. Spec compliant ("⚠️ founder-verify" appropriately marks each), but bucket E carries the most founder-verification load. The summary table at line 325 names this clearly — no fix needed. | No fix. |

**Structural checks (PASS):**
- Exactly 20 entries (grep'd: 20).
- Bucket counts: A=5 US, B=5 UK, C=3 data, D=3 podcast, E=4 Substack — matches spec.
- `⚠️ founder-verify` flag is used on every row where the name is unconfirmed (correct discipline).
- Article URL placeholder only used where the article isn't yet identified.
- Top-3-leverage targets called out (Bennett, Best, Liew) at line 334 — useful prioritisation.
- Compliance check appended at line 354.

---

### 2.4 C1 pitches — 20 personalized journalist pitches (`content/wc2026-read-the-match/2026-05-22-journalist-pitches-20.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **HIGH** | Pitch #2 line 74 | `"I'd be happy to share the chemistry/morale calibration under NDA..."` — `I'd be happy to help` is explicitly listed in `SOUL.md` line 9 as a banned opener pattern. "Happy to share" (used in 5 other pitches) is fine; "I'd be happy to" is the corporate-fluff version. | Replace with `"Happy to share the chemistry/morale calibration under NDA, and we have an embeddable widget if that's useful for an Athletic WC26 explainer."` (drops "I'd be" — saves 2 words, keeps the offer.) |
| **MEDIUM** | every pitch | All 20 pitches begin the personalization paragraph with `[Name] — your recent X piece on (⚠️ founder-verify ...)`. The instruction to the founder is "swap any role placeholder" and "personalize the hook line." If the founder doesn't actually verify and rewrite each hook, the live email reads `Jeff — your recent ESPN FC USMNT roster-shape piece (⚠️ founder-verify exact headline) flagged...` — the placeholder leaks. | The pitches are correct as drafted. Strengthen the founder checklist (line 16) to a single-sentence pre-send blocker: "**Do not send any pitch with `⚠️ founder-verify` text still in the body. If you can't verify the article, do not send the pitch.**" Currently this is implied across three bullets; consolidate into one hard rule. |
| **LOW** | Pitch #16 line 425 | Roger Bennett pitch leads `Rog — your recent MIB episode...` — using "Rog" as familiar address. Bennett is the highest-leverage single contact on the list and `Rog` reads as presumptive if the founder hasn't met him. | Change opener to `Roger — your recent MIB episode...` unless founder has a real first-name relationship. Lower friction, same warmth. |
| **LOW** | Pitch #11 line 312 | Ryan Best pitch is the only one that doesn't carry the "Independent, non-FIFA-affiliated" line in the opener paragraph — it leans entirely on the "post-538 visualization" hook. Per the bucket-A/B/D pattern this is fine (his beat is data-viz, not press), but flagging because the pitch-angle note at line 7 says "all 20" pitches lead with the independent framing. | Optional: add one short line — "Independent, non-FIFA-affiliated, no betting framing — just the model." — to keep the angle consistent. Or accept the variance as deliberate. |

**Voice + structural checks (PASS):**
- Exactly 20 pitches (grep'd: 20).
- Word counts: 95–114 per pitch — all under 120-word cap.
- Each pitch has exactly one ask.
- Each pitch opens with a name (no "Hi"/"Hope you're well").
- No exclamation marks in body copy.
- Sign-off is `— The KickOracle desk` on every pitch.
- Em dash for the aside, used on-spec.
- Compliance check at line 569 — clean.

---

### 2.5 E1 — pricing A/B variants (`content/wc2026-read-the-match/2026-05-22-pricing-ab-variants.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **HIGH** | line 135 | Variant B headline: `"The model called [founder: M1 hit-rate number, e.g. 64%] of last cycle's knockout fixtures."` The placeholder is honest, but the example number **64%** is *higher* than the methodology page's headline 62% (rolling) and there's no source for it. If a founder reads `e.g. 64%` and ships it as the literal number, that contradicts methodology. | Change the example from `e.g. 64%` to `e.g. 62% — the rolling 30-day number from methodology` to anchor the founder fill against the canonical source. Or drop the example entirely and just leave `[founder: M1 hit-rate number from /methodology]`. |
| **MEDIUM** | line 140 | Variant B subhead uses `庄家赔率` (Chinese for "bookmaker odds") inside an English variant's copy. Per `voice-profile.md` line 47 this is an approved Chinese-surface term, but in an English variant the choice reads as a) clever bilingual flourish or b) typo. If this is rendered as-is in EN it's confusing; if it's meant to be replaced with "bookmaker odds" in EN, that's not annotated. | Add a clarifying inline note: `庄家赔率` *(rendered as "bookmaker odds" in EN; kept verbatim in `zh`)*. Same fix at line 163 and 246 where `庄家赔率` appears again in Variant B and Variant C comparison tables. |
| **MEDIUM** | line 98 / 192 / 274 | All three variants leave the refund policy as `[founder: refund policy?]` and `[founder: confirm 7-day vs. 24h-before-kickoff window]`. Per `SOUL.md` "be opinionated — recommend one option with the reason," the variants should recommend a default (the existing `/pricing` already advertises 7-day per the doc itself). | Replace `[founder: refund policy?]` in each variant with: "7-day money-back guarantee (matches the current `/pricing` claim — confirm before launch if changing)." This is recommending the default. |
| **LOW** | line 49, 53, 82 | `ISSUE 15` — see §3 cross-file inconsistencies (methodology says ISSUE 01). | See §3. |
| **LOW** | line 60 / 143 / 231 | Primary CTA `Take the Pass — $39.99 →` — sentence-case, em dash, on-voice. Good. | No fix. |
| **LOW** | line 108 | Footer microcopy variant A: `— Issued from a desk that fell in love with the game.` Reads slightly more sentimental than the `samples.md` golden standard. Probably fine — Variant A is the editorial/prestige play — but worth flagging as the line that's most likely to age into hype if the brand drifts. | Acceptable as-is for A/B testing. Worth noting in the post-test debrief. |

**Voice + structural checks (PASS):**
- 3 variants, all priced at $39.99 (Pass) / $9.99 (Premium).
- All comparison tables 6–7 rows (spec says 5–7).
- All three variants have 3 FAQs.
- Footer microcopy on all three.
- Tracking notes per variant (UTM, cookie name, events).
- Cross-variant launch checklist at line 281.
- No `博彩` in any user-visible Chinese string.
- No exclamation marks. No Title Case headlines. No banned hype words.

---

### 2.6 P0-11 — SEO quick-wins spec (`reports/wc2026-read-the-match/2026-05-22-seo-quickwins-spec.md`)

Engineering spec — light voice rules. No findings. The copy slots inside it (e.g., the bracket page title and description proposed at line 268–292) are the only user-facing surfaces; reviewed below.

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **LOW** | line 269 | Proposed bracket meta description (~290 chars including the "From the Round of 32..." sentence): "**Build your World Cup 2026 bracket with AI-powered probabilities...** From the Round of 32 to the final at MetLife Stadium on July 19, KickOracle's model shows you every fork — and what to do at each one." Title-case in "World Cup 2026 Bracket Predictor — AI Picks for All 104 Matches" is **correct** (title-case is appropriate for `<title>` tags); H1 stays sentence-case in the locale strings (line 290). | No fix — title-case in `<title>` is SEO-conventional; H1 sentence-case satisfies the brand voice rule. The split is intentional and well-handled. |
| **LOW** | line 290 | Locale string `intro` block: "The argument over a beer afterwards is the point." On-voice; nice line. | No fix. |

**Structural checks (PASS):** four P0 items each with copy-paste code, `curl`-able acceptance, effort estimate. Master verify script at line 622. Engineering-ready. No banned-CN token risk in JSON-LD payloads (explicit at line 712).

---

### 2.7 P0-18 — Peec.ai seed queries (`research/wc2026-read-the-match/2026-05-22-peec-ai-seed-queries.md`)

Strategy doc. Light voice rules. No findings.

**Structural checks (PASS):** 50 queries across 4 clusters (12 + 16 + 12 + 10). Compliance call-out at line 8. Tracking-tier breakdown explains the $49/mo allocation. Re-rank rules for budget tightening/loosening at line 140 / 152. Five competitor brands for citation-share benchmarks at line 162. Two founder-input questions at line 200.

**Voice (PASS, light):** opinionated where it should be ("if we crack 10%+ citation share on those five by Jun 25, the AI-SEO play is working" — concrete bar, no hedging).

---

### 2.8 P0-19 — GA4 instrumentation spec (`reports/wc2026-read-the-match/2026-05-22-ga4-instrumentation-spec.md`)

Engineering spec. Light voice rules. No findings.

**Structural checks (PASS):** six conversion events (§A), supporting funnel events (§B), UTM persistence rules (§C), `ko_pricing_variant` cookie spec (§D), dashboards (§E), QA checklist (§F), sitemap resubmission (§G), founder picks (§H). Minimum-viable cut for Jun 11 kickoff at line 644. Compliance grep on Chinese surfaces at line 537.

**Voice (PASS, light):** recommendation up front at line 22 ("**GA4 direct via `gtag.js`, with GTM kept for everything else.**") — on-spec for SOUL "be opinionated."

---

### 2.9 P0-20/21 — Reddit AMA package (`content/wc2026-read-the-match/2026-05-22-ama-package.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **CRITICAL** | Q4 line 201 | `"Euro 2024 round-of-16: Spain vs Germany. Model gave Spain 31% to win in 90, Germany 38%, draw 31%. Actual outcome was a Spain extra-time win..."` — these three specific pre-match probabilities (31/38/31) are stated as if they are real historical model outputs. There is no `[CONFIRM]` flag and no link to a published backtest. If these numbers cannot be reproduced from the model's backtest log, this Q&A invents the model's history in a Reddit AMA — the highest-credibility-risk surface in the sprint. | Either (a) `@data-analyst` confirms the exact probabilities from the Euro 2024 backtest log before 2026-05-27 EOD and the founder commits to citing the verified numbers in-thread, or (b) replace with a generic example: `"Euro 2024 round-of-16: Spain vs Germany. Model under-weighted the extra-time-into-pens tail — Spain won in extra time on a probability the model rated as a coin flip. We tightened the Dixon-Coles correction afterwards but the knockout-stage tail is still the model's worst region."` Drop the invented 31/38/31. |
| **HIGH** | Q1 line 183 | `Headline hit rate: [hit rate: 62% int'l / 53% club — confirm with @data-analyst before AMA].` Correctly flagged as needing data-analyst confirmation **and** correctly aligned with the methodology page's 62%/53%. But the methodology page (deliverable 1) states 62%/53% as live with no equivalent `[CONFIRM]` flag (see §2.1). Either both are confirmed or both stay flagged. | Resolve in tandem with §2.1 HIGH. If 62%/53% are confirmed, drop the `[CONFIRM]` flag here and ship; if not, methodology page must also flag. |
| **HIGH** | Q2 line 189 | `"...when Mbappé's fitness ticks down we surface a [~1.4pp] drop in France's group-stage win prob."` The `[~1.4pp]` is bracketed (good — signals estimate) but the AMA execution checklist line 284 confirms this number needs `@data-analyst` sign-off. Currently reads as if it's a published, live number. | Per the existing data-analyst checklist (line 284), this is correctly flagged for confirmation. No additional fix — but Q2 in the founder's pre-rehearsed answers (line 286) must use the confirmed number. Make sure the rehearsal step happens. |
| **HIGH** | Q5 line 207 | `[CONTRARIAN-1: model has Team X at Y% vs market implied Z% — confirm with @data-analyst]` — three placeholders. Correctly flagged. If founder is asked Q5 (the most-likely-asked contrarian-call question — see line 332 executive summary "most upvoted in Euro 2024 AMAs") and the placeholders are not filled, the AMA fails its highest-leverage moment. | Already correctly flagged. The risk is operational — make sure the founder has the three picks loaded as a draft tab before 13:00 ET on 2026-05-28 (the runbook handles this at line 290). No copy fix; the discipline is on the runbook. |
| **MEDIUM** | Q11 line 243 | `"Have you considered tipping / odds / betting integration?"` answered with a firm "No, and not planned. KickOracle is an editorial fan companion, not a tipster product." On-voice, on-positioning, refuses the framing — exactly what the spec asked for. Good. | No fix. This Q is the spec's gold-standard. |
| **MEDIUM** | line 261 / Q14 | `"...women's World Cup 2027 (which we've already done an internal backtest on the Champions League knockouts to keep ourselves honest about)"` — slightly tangled sentence. The "internal backtest on the Champions League knockouts" is name-dropped but never explained; if a Redditor asks about it, the founder will have to wing the follow-up. | Either drop the parenthetical (the simpler version reads cleaner), or expand it into one clean line: `"...women's World Cup 2027 (the data pipeline already cuts to the women's leagues — we've backtested it against the 2025 Champions League knockouts as a calibration exercise)."` |
| **LOW** | line 28 | Modmail to r/soccer claims "42K newsletter subscribers." Positioning.md (`brand-context/positioning.md` line 90 proof points) gives 42,000. Match. Other sprint outputs use 42K/42,000 interchangeably. Reddit AMA body line 126 also uses 42K. Pricing E1 line 82 uses 42,000. Consistent enough. | No fix. |
| **LOW** | line 49 | "I've memorised the 15 most-likely questions" — minor anglicism (`memorised`). Methodology page also uses British spellings (`favourite`, `recognises`, `realisable` would be too). Internally consistent — KickOracle voice has settled on UK English in EN. | No fix. |

**Voice + structural checks (PASS where flagged):**
- 15 Q&As (correct count).
- Founder voice "I" not "we" — used on build/decision questions (Q3, Q6, Q9, Q11, Q14, Q15). Mixed but appropriate.
- Word counts: 89–111 per answer — all within 60–150 target.
- Q11 refuses betting framing — explicit, on-voice, fits Path A.
- No exclamation marks in any answer body.
- Sign-off `— The KickOracle desk` (line 336).
- T-7 → T+24h runbook is operationally complete.

---

### 2.10 B2 — team previews (8 files, `content/wc2026-read-the-match/teams/2026-05-22-{argentina,brazil,england,france,germany,portugal,spain,usa}.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **HIGH** | every file, "Model dials" table | Every dial score in every team file carries `[estimate, confirm with @data-analyst]`. That is **32 estimate flags across the 8 marquee teams** (4 dials × 8 = 32). The spec said "4 model dials with `[estimate]` flags" — the flagging is correct discipline, but the doc will not ship as a public page until the data-analyst replaces the placeholders with real numbers AND the prose body line ("Chemistry is where Argentina earn their advantage…") matches the locked dial. Until then, these are internal drafts, not publishable team previews. | Block public ship until `@data-analyst` provides the real chemistry/morale/stability/familiarity numbers for all 8 teams. The model dials are the load-bearing data layer of the preview — body copy can stand on its own narrative spine, but the dials are the proof. |
| **HIGH** | every file, body | Every preview has at least one `[stat-verify]` flag in the prose body (coach in post, opponent in fixture, average age delta, etc.). Spec says `[stat-verify]` is correct flagging — the question is **how many can be locked before ship**. Argentina has 1, Brazil 2, England 1, France 1, Germany 3 (incl. Kroos return), Portugal 2, Spain 1, USA 2. Total ≈ 13 stat-verifies across 8 files. | Coach-in-post is locked for most teams (Scaloni, Deschamps, de la Fuente, Nagelsmann, Martínez, Pochettino — all current). England carries the largest open verification: "Southgate's successor as of squad announcement." That single ambiguity blocks the England preview; the other seven can ship once `@data-analyst` confirms the dial scores. |
| **MEDIUM** | every file, "Top 3 fixtures to watch" | Every team's fixture list includes `[stat-verify: opponent + date once group draw locks]`. The 2026 group draw is the moment this section comes alive. Until the draw lands, these read as scaffolding. | Either ship as-is with the `[stat-verify]` clearly visible (transparent), or hold the public publish until the draw is final and rewrite the three fixtures per team. Internal-publish (within KickOracle's editor surface, not public) is fine immediately. |
| **MEDIUM** | every file, "Read more on KickOracle" | Every preview's group dossier link is `[link: group page once draw confirmed]` — placeholder. Three of eight previews are missing a city-guide link too (the `/cities/[host-city]` link is always TBD). Consistent — and consistent failure to ship without the group draw. | Same as above: gate on draw landing. |
| **MEDIUM** | Argentina lines 19 + 23 | Argentina preview is the only one of the 8 with body-text repetition: lines 19 and 23 both say *"projections assume the spine plays close to peak across seven matches in a North American summer."* Same sentence, twice. | Drop the duplicate sentence at line 23 — the surrounding paragraph still flows. Argentina drops from 251 words to ~228, still inside the 250±30 spec. |
| **LOW** | Germany line 15 | Germany preview includes "Kroos `[stat-verify: confirm return from retirement / squad inclusion]`" — Kroos retired from international football after Euro 2024. Including him as a probable starter, even flagged, will read as an obvious factual miss to any informed reader. | If `@data-analyst` confirms Kroos has not returned, rewrite the line to: "The system is a 4-2-3-1 with Kimmich and Andrich anchoring midfield, Wirtz at the 10, and Musiala and Sané inverting from the wings." Drop Kroos. |
| **LOW** | each file, frontmatter slug | Slugs are `/teams/argentina-world-cup-2026` etc. Looks fine. The B1 PSEO keyword-map references team links as `/teams/argentina` (no `-world-cup-2026` suffix) — these are different URLs. If both ship, the internal-link graph fragments. | Decide once: either the team dossier lives at `/teams/[country]` (matching keyword-map and PSEO references) or at `/teams/[country]-world-cup-2026` (matching B2 frontmatter). Both reasonable; pick one. Recommended: `/teams/[country]` per existing parent-repo route convention. |

**Voice + structural checks (PASS):**
- Tactical preview body word counts: 251–287 words (within 250±30 spec).
- All 8 teams have distinct angle: Argentina (the champions on a clock), Brazil (a new manager, an old problem), England (the talent is here, the system isn't), France (the deepest squad in the draw), Germany (Nagelsmann's rebuild, finished), Portugal (the most talented squad never to win one), Spain (the press decides this one), USA (the home tournament arrives early).
- All headlines sentence-case (or proper-noun + descriptor).
- No exclamation marks, no banned hype words.
- M. Ribeiro byline on all 8.
- Internal-link CTA to `/bracket` on all 8.
- 4 model dials per team, all flagged `[estimate]`.
- 3 fixtures-to-watch per team.

---

### 2.11 B1 — PSEO bracket cluster (12 files + keyword-map, `content/wc2026-read-the-match/pseo/2026-05-22-pseo-*.md` + `keyword-map.md`)

| Severity | Location | Issue | Suggested fix |
|---|---|---|---|
| **MEDIUM** | pseo-06-group-a-predictions.md line 67–69 | Internal team links use placeholder slugs `{group-a-team-2-slug}` and `{group-a-team-3-slug}` — these are template variables that will not render. Page ships only after the FIFA group draw lands and these are filled. | Block public publish for this file until the draw is set. Other 11 PSEO files don't have unresolved template variables — they ship before this one. |
| **MEDIUM** | pseo-09-final-prediction.md lines 76–78 | Same pattern — `{winner-slug}`, `{runner-up-slug}`, `{dark-horse-slug}` are template variables. Three internal team links are unresolved. | Either fill at ship time with the model's current call (preferred — they update nightly), or block public publish until the model has a stable call. Doc explicitly says "The page re-renders nightly" — make sure these placeholders resolve in the build pipeline, not after. |
| **MEDIUM** | pseo-12-host-cities-guide.md line 74 | New York host city listed as "New York / NJ" with venue MetLife Stadium. Internal link at line 93 reads `kickoracle.com/cities/east-rutherford`. If the canonical city slug on the parent site is `new-york-nj`, `metlife`, or `east-rutherford`, only one matches the live URL. | Confirm canonical city slug with engineering (`brand-context/positioning.md` references `/cities/[city]` generically). If the parent site uses `east-rutherford`, fine — but the H1 column "New York / NJ" needs to align with whatever city dossier page actually exists. |
| **MEDIUM** | pseo-09 lines 38–40, 64, 90 | Final-prediction page liberally uses italicised placeholder numbers — *"sits in the low twenties,"* *"X%,"* *"roughly four points,"* *"5%"*. Frame is honest (we don't know the final yet) but a public page with 4+ italicised "we'll fill this in" placeholders reads as half-finished. | Either (a) wire the model's nightly output to populate these in the build (the spec implies this is the intent), or (b) reduce the italicised placeholders to one canonical number — the projected final's combined probability — and rewrite the rest of the prose around what's stable. Don't ship with 4 italicised TBDs in the public copy. |
| **LOW** | keyword-map.md line 20 | Row 1 (`world cup 2026 bracket`): "PSEO URL is `/world-cup-2026/bracket` and canonical points at `/bracket`. Treat as a near-duplicate hub… or 301 if duplication risk surfaces in GSC." Correct cannibalization defence. | No fix. |
| **LOW** | every PSEO file | All 12 use `<!-- model-output block: ... -->` HTML comment annotations to mark the data slots. Helpful for engineering hand-off; not user-visible. | No fix. |
| **LOW** | pseo-03-simulator.md line 87 | Cites FiveThirtyEight as a reference for the 10,000 sims trade-off — "Same cost-accuracy trade-off [FiveThirtyEight](https://projects.fivethirtyeight.com) used to make." Honest citation; 538 is no longer active (shut down 2023, also acknowledged in the journalist target list). Reads fine as a historical reference. | No fix. |
| **LOW** | pseo-10-winner-odds.md compliance_note in frontmatter | Frontmatter explicitly states "Informational reframe per task spec. No 博彩 in zh equivalent. No bookmaker click-outs. No promo language." Good discipline. H1 reframed to "World Cup 2026 winner — the Oracle's call" per spec. | No fix. |

**Voice + structural checks (PASS):**
- All 12 files have ≥80-word editorial paragraph above the data block (range: 89–125 words).
- All have 3 FAQs.
- All have ≥3 internal links (range: 4–6).
- All have `/bracket` CTA.
- All H1 unique and sentence-case.
- Cannibalization defence documented in keyword-map.md.
- No exclamation marks, no banned hype words, no Title Case.
- No `博彩` in any user-visible string (every instance is a backtick'd compliance reference).
- Hreflang reciprocals for all 19 locales on every page.

---

## 3. Cross-file inconsistencies

| # | Topic | Where it appears | Conflict | Suggested resolution |
|---|---|---|---|---|
| 1 | **Hit-rate claim** | methodology line 19 (62% int'l / 53% club, stated as live), AMA Q1 line 183 (same numbers but flagged `[CONFIRM]`), pricing Variant B line 135 (`e.g. 64%`, founder-fill placeholder), PSEO-07 line 89 (60% R32 / 67% R16 — different metric), PSEO-01 line 90 ("mid-to-upper range," vague) | Five different framings of the same underlying claim, with no single canonical source. The risk: methodology states a number, AMA flags the same number for confirmation, pricing uses a different example, PSEO references a different cut. A journalist or Redditor can find the contradiction in 90 seconds. | Lock to one canonical number on the methodology page. Methodology becomes the source of truth. Every other deliverable cites methodology rather than re-stating. AMA Q1: drop the `[CONFIRM]` flag once methodology is locked; cite the live methodology number. Pricing Variant B: replace `e.g. 64%` with `e.g. {methodology hit rate}` so the founder pulls from the same source. PSEO-07's R32/R16 cuts are backtest-specific — fine as-is, but the page should link to `/methodology` as the canonical hit-rate source. |
| 2 | **Brier score** | methodology line 93 (`0.19` rolling, baseline `0.25`), AMA Q1 line 183 + line 124 (`0.198` Euro 2024, `0.211` Copa 2024, average bookmaker `~0.205`) | Methodology states a rolling number; AMA states two tournament-specific backtest numbers and adds a bookmaker baseline (`~0.205`) the methodology page doesn't mention. Numerically consistent (0.198 ≈ 0.19), but framing diverges. | Methodology page should include both: the rolling Brier (`0.19`) **and** the per-tournament backtests (`0.198 Euro 2024 · 0.211 Copa 2024 · ~0.205 bookmaker baseline`). Single source. AMA cites methodology. |
| 3 | **ISSUE number** | methodology line 13 (`ISSUE 01`), pricing E1 line 49 + line 82 (`ISSUE 15`), team-preview-argentina draft line 9 (`ISSUE 15`) | Same campaign, same week, two different issue numbers. The pricing Variant A specifically uses "Issue 15 magazine framing" as the brand prestige play. Methodology says Issue 01. | Lock to one. Recommended: **Issue 15** for campaign-aligned editorial (pricing, team previews, methodology). Reasoning: the brand has shipped 14 prior editions per the pricing trust line ("Issue 15 of a desk that has shipped 187 editions to 42,000 readers"). Methodology updates the eyebrow to `ISSUE 15 · METHODOLOGY · KICKORACLE DESK`. |
| 4 | **Coach names** | All 8 B2 teams use named coaches; AMA Q4 cites "Spain vs Germany" Euro 2024 R16 result without naming the coach. | No conflict — coaches consistent. | No fix. |
| 5 | **Pricing** | $39.99 Tournament Pass + $9.99/mo Premium — appears in 7+ files. Pricing E1 line 17, methodology page doesn't mention price, AMA Q9 line 231 ($39.99), pricing-ab-variants line 8 ($39.99 / $9.99). No `$19–29` remnants. | Clean. | No fix. |
| 6 | **Byline** | methodology line 110 (`M. Ribeiro · Lead Analyst, KickOracle desk`), 8 B2 team previews (`By M. Ribeiro · KickOracle desk`), AMA + pitches (`— The KickOracle desk`) | Minor: M. Ribeiro carries "Lead Analyst" title on methodology, not on team previews. The AMA founder voice is the founder, not M. Ribeiro — and the AMA correctly signs `— The KickOracle desk` as a fallback for the modmail/stickied comment. | Drop "Lead Analyst" on methodology to align with the B2 byline pattern, OR add the title to B2 previews. Either; small fix. |
| 7 | **Team-dossier URL** | B2 previews frontmatter: `/teams/argentina-world-cup-2026`. B1 PSEO + journalist pitches reference `/teams/argentina`. | Two different URLs for the same dossier. | Pick one canonical slug. Recommended: `/teams/[country]` (matches parent-repo `src/app/[locale]/teams/[slug]/page.tsx` route and the keyword-map's existing references). Team-preview frontmatter slugs need to be rewritten. |
| 8 | **Sample numbers in AMA Q4** | AMA Q4 line 201 (`Spain 31% / Germany 38% / draw 31%` for Euro 2024 R16) | Three specific historical probabilities stated as model output. No `[CONFIRM]` flag, no link to backtest. Risk: invented. | See §2.9 CRITICAL — confirm with `@data-analyst` before AMA, or replace with generic example. |

---

## 4. Top 5 things to fix before anything ships

1. **CRITICAL — AMA Q4** (`content/wc2026-read-the-match/2026-05-22-ama-package.md` line 201). Confirm or remove the Spain 31% / Germany 38% / draw 31% Euro 2024 numbers before 2026-05-27 EOD. Reddit AMA is the highest-credibility-risk surface in the sprint; one invented historical probability cited on r/soccer is a 6-month reputation problem.
2. **HIGH — Lock the hit-rate / Brier story across all 5 surfaces** (methodology, AMA, pricing E1, PSEO-07, PSEO-01). One canonical number on methodology, every other deliverable cites it. See §3 row 1 + 2. This is the single biggest cross-file inconsistency in the sprint and the easiest one to actually fix.
3. **HIGH — Block B2 team previews from public ship** until `@data-analyst` provides real numbers for the 32 model dials across the 8 marquee teams (`teams/2026-05-22-{8 nations}.md`). Internal drafts are fine; public team previews with `[estimate, confirm with @data-analyst]` on every dial are not. Also: drop Kroos from Germany preview unless his return is actually confirmed.
4. **HIGH — Pitch #2 voice fix** (`content/wc2026-read-the-match/2026-05-22-journalist-pitches-20.md` line 74). Replace `"I'd be happy to share..."` with `"Happy to share..."` Banned opener phrase per `SOUL.md` line 9.
5. **MEDIUM — Lock ISSUE NN once across the sprint.** Methodology says ISSUE 01, pricing says ISSUE 15. Pick 15 (campaign-aligned with the 187-editions trust line), update methodology eyebrow.

---

## 5. 250-word summary

Eleven deliverables reviewed across the 2026-05-22 sprint output: **7 ship, 4 ship with edits, 0 block.** Compliance is clean — every `博彩` instance in the output is a backtick'd meta-reference (allowed under `CLAUDE.md` §5); no user-visible Chinese string contains the banned token. No FIFA marks claimed. No exclamation marks in body copy. No banned hype words. Voice is consistent with `voice-profile.md` across the user-facing surfaces: editorial-magazine tone, sentence-case headlines, em-dash + colon rhythm, second person, anti-hype throughout.

**Three patterns across the sprint:**

1. **Estimate-flag discipline is excellent on the team previews and PSEO but the methodology page breaks ranks** — it states 62%/53% hit rate as live without a `[stat-verify]` while every other deliverable that touches the same number flags it. The methodology page is the source of truth; if 62%/53% are not actually live on the homepage tile, the whole sprint inherits a credibility bug from one unflagged number.
2. **Cross-file consistency on numbers is the largest single editorial risk.** Hit-rate (5 framings), Brier score (2 framings), ISSUE number (1 vs 15), team-dossier URL (2 slugs). Each is a small fix; the aggregate is fixable in a one-hour pass before any deliverable ships.
3. **Every B2 team preview carries `[estimate, confirm with @data-analyst]` on every model dial** — by design (the spec asked for this), but it means the 8 marquee team previews cannot ship publicly until the data-analyst replaces the placeholders. Internal drafts ship today; public team pages wait for the data lock.

**The single biggest editorial concern: the AMA Q4 invented historical probability** (Spain 31% / Germany 38% / draw 31%, Euro 2024 R16). Either confirmed by the data-analyst or removed before 2026-05-28, 13:00 ET. Nothing else in the sprint carries the same downside risk per word.

— F1 / editorial QA
