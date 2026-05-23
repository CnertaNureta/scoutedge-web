# Social Templates — X / TikTok Match Cadence

Drop into the X scheduler (`scoutedge_intelligence/scripts/x_auto_post.py` if it exists, else manual via Buffer/Hypefury). TikTok captions are for the in-app upload screen.

`{{slot}}` placeholders are filled by the scheduler. Anything in `[ ]` is hand-edited copy.

---

## X — Match preview (auto-post 6h before kickoff)

**Variant A — head-to-head with probabilities**:

```
{{home_emoji}} {{home_name}} vs {{away_name}} {{away_emoji}}
{{kickoff_local}} • {{venue}}

KickOracle model:
{{home_name}} win   {{home_win_pct}}%
Draw                {{draw_pct}}%
{{away_name}} win   {{away_win_pct}}%

Edge vs market: [+/-{{edge_pp}} pp for {{edge_team}}]

Full breakdown: kickoracle.com/{{match_slug}}
```

**Variant B — the "thing to watch"** (3-line):

```
{{home_name}} vs {{away_name}} in {{hours_to_kickoff}}h.

The model's biggest concern: [hand-edit one-liner — e.g. "{{home_name}}'s xG conceded from set pieces"]

Full preview → kickoracle.com/{{match_slug}}
```

**Variant C — single player spotlight**:

```
One name to watch in {{home_name}} vs {{away_name}}:

[{{player_name}}] — {{player_rating}} OVR
[hand-edit: one specific stat, e.g. "completed 87% of progressive passes in qualifying"]

→ kickoracle.com/teams/{{home_slug}}/players/{{player_slug}}
```

Rotate variants A/B/C round-robin across matchdays so the feed doesn't look templated.

---

## X — Post-match recap (auto-post 20 min after full-time)

```
Full-time: {{home_name}} {{home_goals}}–{{away_goals}} {{away_name}}

Model pre-match: {{predicted_outcome}} ({{predicted_pct}}%).
Result: {{actual_outcome}}.
Outcome calibration this week: {{rolling_calibration_pct}}%.

The biggest surprise: [hand-edit — e.g. "shot-quality flipped — {{home_name}} took 14 shots but only 0.71 xG"]

→ kickoracle.com/{{match_slug}}/recap
```

If the model got it right, *don't* gloat. Lead with the number and let the timeline notice.

---

## X — Daily morning post (08:00 UTC, evergreen for tournament window)

Rotate themes:

- Monday: "Group X scenarios still alive" with a tree of remaining outcomes.
- Tuesday: "Player of the weekend" — highest model rating uplift.
- Wednesday: "Today's biggest model-vs-market spread."
- Thursday: One host city travel tip + image.
- Friday: "This weekend's three picks the consensus is wrong about."
- Saturday: Live ticker thread starts.
- Sunday: Week roundup; tease next week.

---

## X — Threaded match-day live tweets

Top-of-thread tweet:

```
🟢 LIVE: {{home_name}} vs {{away_name}} — KickOracle thread

Pre-match probability: {{home_win_pct}}% / {{draw_pct}}% / {{away_win_pct}}%

Posting goal-by-goal probability shifts in this thread.

(Mute the thread if live tweets aren't your thing.)
```

Per-goal tweet:

```
GOAL {{minute}}' — {{scorer}} ({{team_name}})

Probability shift:
{{home_name}}  {{old_home}}% → {{new_home}}%
Draw           {{old_draw}}% → {{new_draw}}%
{{away_name}}  {{old_away}}% → {{new_away}}%
```

End-of-thread tweet:

```
Full-time recap thread → [link to single-tweet recap above]

Tomorrow's matches + previews land at 08:00 UTC.
```

---

## TikTok / Reels — 45s recap

**Hook (0–3s)** — text overlay on a 1-second clip of the winning team celebrating (CC-licensed news footage; or your own animated graphic):

> "Our AI gave {{losing_team}} a {{losing_pct}}% chance. Here's what it missed."

**Setup (3–12s)** — animated bar chart showing pre-match probabilities zoom in:

> "The model loved {{losing_team}} because of {{factor}}."

**Twist (12–25s)** — actual outcome highlight + model's biggest miss:

> "But this happened. The two inputs the model under-weighted: {{factor_1}} and {{factor_2}}."

**Payoff (25–40s)** — what the model has updated to:

> "Tonight's update: {{updated_pct}}% for {{losing_team}} next match. Down from {{old_pct}}%."

**CTA (40–45s)** — text overlay only, no voiceover:

> "All 48 teams, free. kickoracle.com"

**Caption (under post)**:

```
{{losing_team}} fans, sorry. The model owes you one.
Full breakdown in bio.
#worldcup2026 #footballai #soccertok
```

**Hashtag rule**: 5 hashtags max, half generic (`#worldcup2026`) half specific (`#brazilfootball`, `#elclasico`). Never more.

---

## TikTok — "Player card reveal" series

Format: open a single player's KickOracle card on screen, 30 seconds, voiceover explaining ONE surprising number on it. Each video focuses on exactly one player.

**Script template**:

```
[0-2s — name on screen]
"{{player_name}}."

[2-7s — show the rating]
"FIFA-style overall: {{ovr}}. People expect higher. Here's why the AI says it shouldn't be."

[7-25s — one input]
"His {{stat_name}} this club season is {{stat_value}}. That's {{relative_context}}. The model penalises this by {{points}} OVR."

[25-40s — counterpoint]
"But — and here's the part nobody talks about — his {{counter_stat}} is in the top {{percentile}} of {{position}}s going to the Cup. That's why he's not lower."

[40-45s — close]
"Full card in bio. Tomorrow: {{next_player_teaser}}."
```

Produce one per day for 30 days from now to kickoff. Series compounds — the audience returns to see who's next.

---

## Reel / Shorts — "30-second group preview" series

One reel per group (12 total). Produce all in one sitting on a Saturday; drip-publish across the next two weeks.

**Per-reel script**:

```
[0-3s] "Group {{letter}} — predicted in 30 seconds."

[3-8s] "Pre-match favourites: {{teams_sorted_by_prob}}"

[8-18s] "The model's bold call: {{team}} at {{pct}}% to advance. Higher than the market. Why? {{1-line reason}}."

[18-25s] "The team to fear: {{team}} — biggest downward swing in our last update."

[25-30s] "Group {{letter}} dossier, full data → kickoracle.com/groups/{{slug}}"
```

---

## Bluesky / Threads (cross-post)

X copy works mostly as-is. Trim trailing hashtags on Bluesky (community norm). On Threads, replace `→` with `Link in bio`.

---

## Posting cadence — week-by-week (May 19 → Jul 19)

| Window | X posts/day | TikTok/day | Reddit (per week) |
|---|---|---|---|
| **Now → May 25** | 3 | 0.5 (3/wk) | 1 launch post |
| **May 26 → Jun 1** | 4 | 1 | AMA mid-window |
| **Jun 2 → Jun 10** | 5 | 1 | 0 — protect the AMA goodwill |
| **Jun 11 → Jun 27 (group stage)** | 6+ (auto match preview/recap) | 1–2 | Match-thread comments only |
| **Jun 28 → Jul 18 (knockouts)** | 8+ | 2 | Match-thread comments + one "what the model got right" post after a knockout |
| **Jul 19 → Jul 26** | 4 | 1 | Post-mortem post on Jul 21 |
| **Aug onward** | 1–2 club-football repurpose | 1/wk | — |
