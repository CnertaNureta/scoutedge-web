---
name: email-sequence
description: Write KickOracle email — welcome/onboarding sequences, campaign blasts, the daily/weekly briefing email, re-engagement. Beehiiv-ready. Use for anything sent to the newsletter list. Owned by @content-creator.
---

# Skill: email-sequence

Writes email that gets opened, read, and clicked — in the KickOracle desk voice.

## 1. Load context

- `brand-context/voice-profile.md` + `brand-context/samples.md` — the shipped 5-email welcome
  sequence in `samples.md` is the gold standard for rhythm and tone.
- `brand-context/positioning.md` — segment + the tool/page each email should drive to.
- `context/learnings.md` → `## email-sequence`.

## 2. Establish format

Confirm: email type (welcome drip / blast / briefing / re-engagement), number of emails, the
trigger, and the destination URL per email. Per-email shape:

- **Subject** — opens with a number or a name. Never starts with "Welcome". A/B variant for blasts.
- **Preheader** — one line, complements the subject (doesn't repeat it).
- **Body** — short. One idea, one CTA, one link to a destination URL from `assets.md`.
- **Sign-off** — `— The KickOracle desk` or `— KickOracle`.
- **PS** — optional, often the most-read line; use it for a second small hook.

## 3. Execute

- Match the `samples.md` rhythm: short paragraphs, dry wit, generous (free things said as free),
  no fake urgency, no gloating.
- Each email in a sequence does exactly one job and links to exactly one place.
- Provide Beehiiv setup notes: trigger, send window, suppression, engagement gate (drop subs
  with zero opens by the sequence end to protect deliverability).
- Chinese-locale email: grep for `博彩` before done.

## 4. Wrap up

- Write to `output/content/{YYYY-MM-DD}-email-{slug}.md` — all emails + the Beehiiv setup notes
  in one file.
- Re-read against `voice-profile.md` and `samples.md` before done.
- Append corrections to `context/learnings.md` → `## email-sequence`.

## Done

Subjects open with number/name · one CTA per email · voice + banned-words checked · Beehiiv
notes included · `博彩` checked for zh · file in `output/content/`.
