---
name: social-content
description: Write KickOracle social copy — X/Twitter posts and threads, match previews/recaps, TikTok/Reels/Shorts scripts, Reddit posts and AMA prep. Use for any platform-native text or video script. Owned by @content-creator.
---

# Skill: social-content

Writes platform-native social copy that links back to a kickoracle.com destination.

## 1. Load context

- `brand-context/voice-profile.md` + `brand-context/samples.md` — the X match-preview/recap and
  TikTok samples are the reference patterns.
- `brand-context/assets.md` — handles, destination URLs, posting cadence.
- `brand-context/competitors.md` — the battle-card ("lead with / avoid") for comparison posts.
- `context/learnings.md` → `## social-content`.
- Source patterns: `../docs/marketing/drafts/social-templates.md` (variant templates, cadence).

## 2. Establish format

Confirm: platform, format, the match/topic, and the destination URL. Supported formats:

- **X single post** — match preview (variant A probabilities / B thing-to-watch / C player
  spotlight) or recap. Rotate variants so the feed isn't templated.
- **X thread** — match-day live thread, "consensus is wrong" thread, explainer thread.
- **TikTok / Reels / Shorts script** — timed beats (hook 0–3s, setup, twist, payoff, CTA),
  caption, ≤5 hashtags (half generic, half specific).
- **Reddit** — data-rich post or AMA prep. Never post raw predictions to subreddits — they get
  removed. Lead with method ("we ran 10k sims"), link sparingly.

## 3. Execute

- Voice: data-forward, scannable, dry. Numbers visible in the first lines.
- **Never gloat** — if the model was right, lead with the number, let the timeline notice.
- Every post links to a *destination URL* (a page/tool), never directly to the newsletter signup.
- One campaign, one thread — echo the campaign theme and tagline.
- Hashtag discipline: 5 max. Emoji: functional only (flags in match cards, 🟢 LIVE).
- Chinese-locale copy: grep for `博彩`; use `盘口` / `庄家赔率`.

## 4. Wrap up

- Write to `output/social/{YYYY-MM-DD}-{platform}-{slug}.md`. For a multi-post set, one file with
  every post + the suggested posting slot/time.
- Re-read against `voice-profile.md` before done.
- Append corrections to `context/learnings.md` → `## social-content`.

## Done

Platform-native · variant rotation noted · destination URL (not signup) · ≤5 hashtags · no
gloating · voice + `博彩` checked · file in `output/social/`.
