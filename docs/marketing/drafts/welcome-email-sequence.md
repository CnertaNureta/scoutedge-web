# Welcome Email Sequence — 5 emails

Paste into Beehiiv automation. Replace `{{first_name|"there"}}` with the real personalization token Beehiiv exposes (usually `{{ subscriber.first_name | default: "there" }}`).

Subject lines tested on the same hook: open with a number or a name, never with "Welcome".

---

## Email 1 — Day 0 (instant)

**Subject**: Your first AI World Cup prediction (takes 30 seconds)
**Preheader**: 48 teams, 1,100 players, one AI model. Try it now.

```
Hey {{first_name|"there"}},

You're in. Thanks for joining.

Here's what KickOracle does that no other Cup site does: we ran 10,000 Monte Carlo sims across every match, in 19 languages, for all 48 nations. Not just the favourites.

Make your first prediction (it's free, no login needed):
→ https://kickoracle.com/predict

After you pick, you'll see our AI's win probability for every team. It's the fastest way to feel how the model thinks.

I'll send you 4 more emails over the next two weeks to help you get the most out of it. Then once kickoff lands on June 11, we go daily.

— The KickOracle desk

PS: If you want it now, the homepage has everything: kickoracle.com
```

---

## Email 2 — Day 2

**Subject**: The AI's top 10 is wrong about two teams (probably)
**Preheader**: Our model ranks all 48 — here's where it disagrees with the consensus.

```
{{first_name|"Hey"}},

Bookmakers think Argentina, Brazil, France, England, Spain in some order.

Our AI agrees on three. It disagrees on two. Open the power rankings to see who's higher than the market gives them credit for, and who's overrated by the discourse:

→ https://kickoracle.com/power-rankings

The interesting trick: scroll to the bottom of the list. The teams at #40–48 have huge variance bars. The model is genuinely unsure which is the worst team going to North America. That's a fun bracket-pool angle nobody else has.

— KickOracle
```

---

## Email 3 — Day 5

**Subject**: Heading to the Cup? Read this first.
**Preheader**: 16 host cities. Visa rules, prices, transport. One link.

```
{{first_name|"Hey"}},

Quick PSA before tickets and flights get worse: the World Cup is in 16 different cities across three countries. The visa, transport, and hotel rules vary wildly.

We built city pages for all 16 — the ones travel sites won't write because there's no affiliate kickback:

→ https://kickoracle.com/cities

Open it once. If you're not travelling, send it to a friend who is. They'll thank you.

(Mexico City and Toronto are the two with the most "wait, I didn't know that" footnotes. Worth opening those two even if you're not going.)

— KickOracle
```

---

## Email 4 — Day 9

**Subject**: Predict the bracket with 3 friends — winner takes ego
**Preheader**: Private league setup, 60 seconds.

```
{{first_name|"Hey"}},

Predictions are more fun when you can rub them in someone's face.

We built a free private-league mode. You + your friends each lock in picks; the leaderboard updates after every match. No paywall, no ads in the league view.

→ https://kickoracle.com/leagues/create

If you don't have three friends who care about football: yes you do. Send it to the WhatsApp group chat that goes dark for 11 months a year. They'll be back.

— KickOracle

PS: League names are public. Be civil.
```

---

## Email 5 — Day 14

**Subject**: One brief, every morning, free
**Preheader**: Our daily AI briefing is your fastest way to look smart about the Cup.

```
{{first_name|"Hey"}},

When the tournament starts, we send one short briefing every morning: the angle that matters, one prediction, one link. That's it.

You can read the latest one here:
→ https://kickoracle.com/daily-briefing

If you've been opening these emails, you'll like it. If you haven't… also fine, just unsubscribe with the link at the bottom. We don't want to be the newsletter you skip past.

Once a week (Sunday) we'll send a longer one with the model's biggest "the consensus is wrong" calls of the week. That's where Pro members get edge — but the daily brief is free for everyone, forever.

Thanks for being here. See you on June 11.

— The KickOracle desk

PS: Reply to this email if anything's broken. A real human reads them.
```

---

## Drip notes for Beehiiv setup

- Trigger: `subscribed` event from any source.
- Send window: 09:00 subscriber-local time (Beehiiv supports this natively).
- Suppress if user already unsubscribed (default Beehiiv behaviour).
- Engagement gate: if zero opens by Day 14, drop from list to keep deliverability healthy.
- A/B subject line on email 1 — test "Your first AI World Cup prediction" vs "{{first_name}}, you're in — try the AI" for 5% of subs.
