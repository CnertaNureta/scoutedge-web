# KickOracle 首页 + Onboarding 重设计 Spec

> 目标：把 Aha Moment 从"付费后才能体验"前置到"30 秒内 0 注册体验"
> 时间窗口：17 天（世界杯开赛前）
> 北极星指标：D1 回访率 + 分享卡 CTR

---

## 一、设计原则（决策框架）

| 原则 | 含义 | 反例（你现在的版本） |
|------|------|--------------------|
| **Show, don't tell** | 第一屏直接展示一场真实预测，而非描述产品能力 | 现在用文字 "Read the match BEFORE it happens" 描述价值 |
| **Free tier first** | 让用户白嫖 3 场再谈钱 | $39.99 CTA 在首屏 |
| **Aha 视觉化前置** | 5 因子分解（雷达图 / 进度条）必须比概率数字更大 | 现在概率数字是主角 |
| **Friction = death** | 0 注册看完整预测；注册只为参与竞赛 | 部分内容卡在注册墙 |
| **Trust > Promise** | 用 backtest 数据证明，而非用 slogan 承诺 | "Probability you can argue with" 但没有证据 |

---

## 二、信息架构（首页从上到下）

```
┌─────────────────────────────────────────────┐
│  1. STICKY NAV                              │
│  Logo · Matches · Teams · Travel · [Pass]   │
├─────────────────────────────────────────────┤
│  2. HERO（Aha 装载区，占满首屏）             │
│                                              │
│  ⏱ World Cup in 17 days                     │
│  H1: This is what tomorrow's match looks    │
│      like — in numbers                      │
│                                              │
│  [LIVE PREDICTION CARD: Mexico vs S.Africa] │
│  ├ 5-factor radar (Chemistry/Morale/...)    │
│  ├ Win probabilities (62% / 21% / 17%)      │
│  └ [Read full breakdown →]  (NO signup)     │
│                                              │
│  CTA secondary: Browse all 72 matches →     │
├─────────────────────────────────────────────┤
│  3. PROOF STRIP                              │
│  "Backtested on 2022 + 2024 tournaments"    │
│  · 67% match-outcome accuracy               │
│  · 41% exact-score accuracy                 │
│  · Tested on 128 historical matches         │
│  [See methodology →]                         │
├─────────────────────────────────────────────┤
│  4. THE 5 FACTORS（教育用户为什么我们准）    │
│  Why KickOracle isn't just another model    │
│  ┌────┬────┬────┬────┬────┐                │
│  │ELO │XG  │Chem│Mora│Stab│                │
│  └────┴────┴────┴────┴────┘                │
│  Each tile: 1 sentence + micro example      │
├─────────────────────────────────────────────┤
│  5. TODAY'S MATCHES（3 张免费卡）            │
│  Free for everyone — no signup              │
│  [Card][Card][Card]                          │
│  [Locked 69 more matches] → soft paywall    │
├─────────────────────────────────────────────┤
│  6. SHAREABILITY DEMO                        │
│  "Drop this in your group chat"             │
│  [Mockup of share card in iMessage bubble]  │
│  [Try it on tomorrow's match →]             │
├─────────────────────────────────────────────┤
│  7. UPGRADE PITCH（终于到付费）              │
│  You've seen 3 matches. There are 69 more.  │
│  ┌──────────────┬───────────────┐           │
│  │ FREE         │ TOURNAMENT    │           │
│  │ 3 matches/wk │ All 72 matches│           │
│  │ Basic stats  │ + Exact score │           │
│  │              │ + Live ranks  │           │
│  │              │ + Daily intel │           │
│  └──────────────┴───────────────┘           │
│  $39.99 · Price rises to $49 in 7 days      │
├─────────────────────────────────────────────┤
│  8. TRAVEL SECONDARY（可选用户）             │
│  Going to Mexico? Budget calculator →       │
├─────────────────────────────────────────────┤
│  9. FOOTER                                   │
└─────────────────────────────────────────────┘
```

---

## 三、首屏文案（逐字稿）

### 顶栏
```
KICKORACLE   Matches  Teams  Travel  Methodology       [Get Pass $39.99]
```
> `Get Pass` 用次要色（边框按钮），不是主色实心按钮。主色按钮在 Hero 内。

### Hero
```
⏱ Mexico kicks off in 17 days

H1（48-56px, bold）:
This is what Mexico vs South Africa
looks like — in numbers.

Subhead（18-20px, gray-300）:
Five signals. One probability you can argue with.
No login required.

[LIVE PREDICTION CARD ↓ 见下]

CTA primary: See full breakdown →   (绿色实心)
CTA ghost:   Browse all matches    (透明边框)
```

### Hero 内的 Live Prediction Card（**这是 Aha 装载区**）
```
┌────────────────────────────────────────────────┐
│  GROUP A · Jun 11 · Estadio Azteca             │
│                                                 │
│   🇲🇽 MEXICO          🇿🇦 SOUTH AFRICA          │
│   ────────                                      │
│   62%        21%          17%                   │
│   WIN        DRAW          WIN                  │
│                                                 │
│  ──── 5-FACTOR BREAKDOWN ────                  │
│  ELO Rating       ████████░░  Mex +124         │
│  Squad Chemistry  ███████░░░  Mex +18%         │
│  Morale           █████░░░░░  Even             │
│  Stability        ██████░░░░  Mex +9%          │
│  Home Familiarity ██████████  Mex +41%         │
│                                                 │
│  💬 From the editors:                          │
│  "The press decides this one. Mexico's home    │
│  noise is a 9% boost we've measured since 2018"│
│                                                 │
│  [Read full prediction →]   [Share this card]  │
└────────────────────────────────────────────────┘
```

**关键设计点**：
- 5 因子分解必须用**可视化进度条/雷达图**，不能只是数字
- "Share this card" 按钮**前置**到 Hero（让用户立即看到"这可以分享"）
- 没有任何注册/付费门槛

---

## 四、CTA & Paywall 逻辑（核心改动）

### 旧逻辑
```
访问 → 看到 $39.99 → 90% 流失
```

### 新逻辑
```
访问
  ↓
看到 Hero 预测（Aha 触发 1）
  ↓
点击 "See full breakdown" → 比赛详情页（免费）
  ↓
浏览 2-3 场比赛（Aha 强化）
  ↓
第 4 场点击时弹出 Soft Paywall：
  "You've explored 3 matches. That puts you in 
   the top 5% of fans. Unlock the other 69 →"
  ↓
转化 / 注册免费账户（每周 3 场免费）/ 离开
```

### Soft Paywall 文案 A/B 候选

**Variant A：成就感驱动**
> You've read 3 deep-dive predictions. Most fans never go past 1.
> Unlock the other 69 matches → $39.99

**Variant B：紧迫感驱动**
> Tournament starts in 17 days. Get all 72 matches before kickoff.
> Lock in $39.99 (rises to $49 in 7 days)

**Variant C：社交驱动**
> Your friends are going to ask about these matches.
> Be the one with the data. All 72 matches → $39.99

> 推荐先上 A，因为它建立在用户**刚刚发生的行为**上（"you've read 3"），心理学上最有力。

---

## 五、Onboarding Flow（首次访问 60 秒）

```
T+0s    Land on homepage
        → Hero prediction loaded above the fold
        → No modals, no popups, no cookie banner blocking content

T+5s    User scans Hero
        → Eye drawn to 5-factor breakdown
        → "Oh, this is more detailed than I expected"  ← Aha 1

T+15s   User clicks "See full breakdown"
        → Lands on match detail page
        → Sees: prediction history, head-to-head, lineup probabilities
        → "These guys actually have data"  ← Aha 2

T+30s   User scrolls down match page
        → Sees "Share this prediction" CTA
        → Clicks → modal with 4 share format previews
        → "I could actually send this to my group chat"  ← Aha 3 (社交)

T+45s   User goes back, opens another match
        → "Today's matches" section, no paywall

T+60s   User on 3rd match
        → Now invested, has formed mental model
        → Ready for Soft Paywall on 4th attempt
```

---

## 六、技术实现要点

### 必做
- [ ] Hero 预测**服务端渲染**，不能是 client-side fetch（首屏白屏 = 死）
- [ ] 比赛详情页**全部 SEO 友好的服务端渲染**（每场比赛一个 URL，是免费流量入口）
- [ ] 分享卡用 `og:image` 动态生成（每场比赛一张唯一图）
- [ ] 埋点：`page_view`, `prediction_card_view`, `breakdown_expand`, `share_click`, `share_format_selected`, `paywall_shown`, `paywall_cta_click`

### 别做
- ❌ 不要 Cookie Banner 挡首屏（用 footer banner 替代）
- ❌ 不要 Email Popup 在 30 秒内弹（用户还没体验完 Aha）
- ❌ 不要默认开声音 / 视频自动播

---

## 七、A/B 测试优先级（按 ROI 排序）

| 编号 | 测试 | 假设 | 样本量需求 |
|------|------|------|----------|
| T1 | Hero CTA: "See breakdown" vs "Get Pass" | 免费 CTA 提升详情页 CTR 200%+ | 1,000 访客 |
| T2 | Paywall 时机: 第 3 场 vs 第 5 场 | 第 5 场转化率更高（更深 Aha）| 2,000 访客 |
| T3 | 5 因子展示: 雷达图 vs 进度条 | 进度条更易扫读，提升停留 | 1,500 访客 |
| T4 | Paywall 文案: A 成就 vs B 紧迫 vs C 社交 | 成就感胜出 | 3,000 访客（3 组）|

> 17 天内不要超过 2 个并行 A/B，否则样本不够 + 互相干扰。建议：先做 T1（最高 ROI），1 周后做 T4。

---

## 八、本文档之外要补的资源

- [ ] **methodology 页**：详细解释 5 因子怎么算 + backtest 方法（建立信任的关键）
- [ ] **about / who we are 页**：减少"不知道这是谁做的"的不信任
- [ ] **Twitter / X 官方账号**：每天发 1 张分享卡 + 1 条预测准确性 update
- [ ] **Public leaderboard 页**：哪怕只有 50 人，也要展示（社交证明）
