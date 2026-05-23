# Voice Profile — KickOracle

The single source of truth for how KickOracle sounds. Every content/creative/email/social skill
loads this file first. Derived from the live welcome email sequence and social templates in
`../docs/marketing/drafts/` and the brand framing in `../kickoracle-competitive-brief.md`.

## One-line voice

An editorial-magazine football desk that reads the match before it happens — sophisticated but
never gatekept, confident because it shows the numbers, and happy to be argued with at the pub.

## On-brand line (the voice in one sentence)

> *"Probability you can argue with — at the pub."*

## Tone attributes

| Attribute | Means |
|---|---|
| **Editorial / magazine-grade** | Production values of a magazine, not a spreadsheet. Every piece has a narrative spine — data serves the story. |
| **Data-led** | Every claim is anchored to a number, a source, or the model. |
| **Approachable — invites the argument** | Speaks to a peer at the pub, not down from a podium. Sophisticated, never gatekept; opinionated, never a lecture. |
| **Dry / understated** | Wit is allowed; exclamation marks and hype are not. |
| **Direct** | Short sentences. Second person. Gets to the point in line one. |
| **Anti-hype** | No "game-changer", "revolutionary", "amazing", "best". Precision instead. |
| **Quietly confident** | States the call and its reasoning; lets the reader judge. Never gloats. |
| **Generous** | Free things are free, said plainly. The reader is treated as a peer, not a lead. |

Path A guardrail: sophisticated, **not** gambler. Never the promo-code idiom, never "lock of the
day", never fake urgency. We sell understanding, not a betting tip.

## Syntax rules

- Open with a number or a name. Never open with "Welcome" or "Introducing".
- Sentences are short. Break a long one into two.
- One idea per paragraph; 1–3 sentences per paragraph.
- Use the em dash for the aside, the colon for the reveal.
- Active voice. "The model penalises this" — not "this is penalised by the model".
- Contractions are fine ("it's", "you'll"). This is a desk talking, not a press release.

## Vocabulary

**Use**: the model, the AI, win probability, Monte Carlo sims, calibration, edge vs market,
xG, host city, all 48 teams, 19 languages, the daily briefing, the desk.

**Approved in Chinese surfaces**: `盘口` / `盘面`, `庄家赔率`, `ROI`, `信号推送`, `战术 Edge`.

**Banned outright**: `博彩` (any Chinese surface — hard compliance rule, `CLAUDE.md` §5),
`game-changer`, `revolutionary`, `unleash`, `supercharge`, `the ultimate`, `you won't believe`,
`crush`/`dominate`, exclamation-mark hype, fake urgency ("act now!!").

## Sign-offs

- Email: `— The KickOracle desk` (warm) or `— KickOracle` (brief).
- Social: no sign-off; the handle is the sign-off.

## Do / Don't

| Do | Don't |
|---|---|
| "The model gave Brazil 22%. Here's the input it weighted heaviest." | "Brazil is going to SHOCK everyone! 🤯" |
| "Free, no login needed." | "Sign up now to unlock exclusive access!" |
| "If the model got it right, don't gloat — lead with the number." | "We TOLD you so 😎" |
| "We ran 10,000 sims across all 48 teams." | "The most advanced AI ever built for football." |

## Machine-readable profile

```json
{
  "brand": "KickOracle",
  "voice": "editorial-magazine, data-led, approachable, dry, direct, anti-hype, quietly confident",
  "person": "second",
  "sentence_length": "short",
  "reading_level": "plain — peer-to-peer, not corporate",
  "emoji_policy": "minimal; only functional (🟢 LIVE, flag emojis in match cards)",
  "exclamation_marks": false,
  "sign_off_email": "— The KickOracle desk",
  "banned_terms": ["博彩", "game-changer", "revolutionary", "unleash", "supercharge", "the ultimate"],
  "claims_rule": "every claim anchored to a number, source, or the model",
  "compliance": "博彩 must never appear in any user-visible Chinese surface"
}
```

> Last reviewed: 2026-05-21. Re-review if >30 days old (flagged at Heartbeat).
