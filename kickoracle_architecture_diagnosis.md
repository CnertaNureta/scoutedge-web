# KickOracle 预测系统架构诊断

> 基于 `scoutedge_wc2026_prediction_system.md` 完整审阅  
> 诊断日期：2026-05-26  
> 触发问题：测试数据 accuracy 50.6%、Brier 0.698 是否已达足球预测理论上限

---

## TL;DR（一句话结论）

**架构没问题，足球预测确实有天花板，但当前 Brier 0.698 远低于这个天花板 —— 你卡在 calibration 没接入 + 三层合成在低信号下过度反应 + Dixon-Coles 国际队样本太少这三个工程问题上，不是算法天花板问题。修好之后能到 ~0.18-0.20（Vegas 水平），但 accuracy 物理上限就 55-56% 左右。所以营销策略必须避开"beat the bookmaker"的 framing，走 explanation + UGC + transparency 路线。**

---

## Part 1: Brier 0.698 这个数字本身的诊断

代码里的公式 (`attribution.py:2461`):

```python
def brier_score_multiclass(probs: dict, actual: str) -> float:
    score = 0.0
    for outcome in OUTCOMES:
        actual_val = 1.0 if outcome == actual else 0.0
        score += (probs[outcome] - actual_val) ** 2
    return score / len(OUTCOMES)   # ← 除以 K=3，这是 mean-Brier
```

**Mean-Brier 公式下的参照表**：

| 模型水平 | Mean Brier (÷3) | Accuracy |
|---|---|---|
| 完美预测 | 0.00 | 100% |
| 学术 SOTA | ~0.17 | ~55% |
| 538 WC 2022 模型 | ~0.18 | ~54% |
| Pinnacle/Bet365 closing odds | ~0.18-0.20 | ~52-55% |
| **你的目标 (spec 里写的 ≤ 0.20)** | **0.20** | **~52%** |
| **均匀随机猜 (1/3,1/3,1/3)** | **0.222** | **~33%** |
| 理论最大值 (永远 100% 预测错的那个) | 0.667 | 0% |

**🚨 矛盾点 #1**：在这个公式下，**0.698 在理论上不可能出现**（max = 0.667）。可能性：
- 你报的是 **sum-Brier**（没除以 K），对应 mean-Brier ≈ **0.233**
- 或者公式实现跟 spec 不一致（值得 grep 代码确认）

**🚨 矛盾点 #2**（更重要）：accuracy 50.6% 在 3-way 里**不算差**（random=33%），但 Brier 比 random（0.222）**还差**。

> **这种"top-1 还行、概率不可信"的反差，是 calibration 坏掉的经典指纹**。模型在它最自信的那些预测上反复打脸 —— 它选对了人，但赋予的概率（比如 80%）跟实际命中率（比如 50%）严重背离。

---

## Part 2: 架构审阅 —— 哪些是真问题

### ✅ 设计上做对的事（don't change）

1. **Dixon-Coles + ELO + 时间衰减** —— 国际足球预测的标准配方，文献支持充分
2. **Walk-forward validation** —— 不偷未来信息，工程严肃
3. **Claude 四角色解耦**（Feature gen / Diagnose / Synthesize / Translate）—— 避免一个 prompt 既算又解释的常见陷阱
4. **Post-match attribution.py** —— 大部分预测产品根本没有这一层，是真正的工程亮点
5. **WC adjustment layer**（海拔/高温/旅行/休息）—— 北美 WC 这层不能省

### ❌ 真问题（很可能就是 Brier 0.698 的来源）

#### 问题 1：Triple Layer 在 WC 开赛前是**有害**的

`weights.py` 在低流动性时还给 Claude 25% 权重：

```python
# Low liquidity / low trust
return {"ml": 0.50, "poly": 0.05, "sb": 0.20, "claude": 0.25}
```

**症状**：WC 开赛前 7 周，Polymarket 单场流动性大多 < $10K，Sportsbook 早期线也不灵敏。三个 input 都是噪音 → Claude synthesizer 还是被要求"做事"，倾向于把概率推向极端 → Brier 系统性变差。

**Fix**：低流动性时**直接 degenerate 到纯 ML**，Claude 只做翻译不做合成：
```python
return {"ml": 0.85, "poly": 0.0, "sb": 0.15, "claude": 0.0}  # claude=0
```

#### 问题 2：Dixon-Coles `decay_factor` 是给俱乐部足球设的

```python
def fit(self, matches_df, decay_factor: float = 0.0065):
```

国际足球**一年才 8-12 场**，俱乐部一年 40-60 场。`decay_factor=0.0065` 对应约 106 天半衰期 —— 对国家队来说意味着你**只用最近 1-2 场比赛**来 fit team strength。样本极少，参数过拟合到最近场次。

**Fix**：
- `decay_factor` 降到 `0.001-0.002`（半衰期 350-700 天）
- 或者引入 club-to-international transfer：用每个国家队球员俱乐部最近 N 场的加权 xG 作为先验

#### 问题 3：**Calibration layer 写了但没接到生产环路里**

`audit/calibration.py` 里 `IsotonicCalibrator` 写得很标准，但通读 `engine.py` 部分**没看到任何地方调用它**。Synthesizer 输出直接进 API。

> Dixon-Coles + 小样本国际足球的原始概率**几乎一定是过自信的** —— 这是文献里反复确认的 pathology。没有 isotonic / Platt / temperature scaling，Brier 就是会废。

**Fix**：Engine 末端必须接 isotonic regression，在 backtest 数据上预先 fit，每个 outcome 单独 calibrate 后再 renormalize。**这一步单独可能把 Brier 从 0.23 降到 0.19**。

#### 问题 4：Backtest 的统计意义可能不够

```python
def __init__(self, engine_factory, initial_train_size: int = 200, step_size: int = 16):
```

如果 backtest 只在 100-200 场国际比赛上跑，Brier 的 bootstrap 标准误大约 **±0.03-0.05**。0.698（or 0.233）vs 0.667（or 0.222）在统计上**可能根本不显著** —— 你在用很少的样本得出"未达预期"的判断。

**Fix**：
- 必须报告 Brier 的 95% bootstrap CI
- 至少 500+ 比赛样本量（club friendlies + Euro + Copa America 拉进来扩样本）
- 单独跑 Brier on **draws only** 和 Brier on **home wins only** —— 通常 draw 预测最差，是拉低整体的元凶

#### 问题 5：Player λ 模型 **double-counts 对手防守强度**

```python
def expected_goals(...) -> float:
    base_xg = p["xg_per_90"]
    opp_adj = np.exp(-opp_def * 0.5)   # ← 这里调了对手防守
    time_adj = expected_minutes / 90.0
    return base_xg * opp_adj * time_adj * venue_modifier
```

但 team-level Dixon-Coles 在 `score_matrix()` 里已经把 opponent defense 算进 λ 和 μ 了。Player λ 又乘了一遍 —— **对手防守的影响被算了两次**，导致强 vs 弱队的预测概率分布被过度拉开 → 过自信 → Brier 飙升。

**Fix**：让 player λ **只做队内分配**（"全队 xG 里 Mbappé 占多少 share"），不要再 condition on opponent defense。Team 层已经做完那件事了。

#### 问题 6：Synthesizer prompt 给 Claude **过多自由度**

Spec 里 5.3 的 Synthesizer 允许 Claude 在 `adjusted_home_win/draw/away_win` 字段里输出任意概率。在 low-signal regime（WC 开赛前），Claude 没有 ground truth 校准，会**根据 narrative 自由发挥** → 加噪音。

**Fix**：hard-constrain Claude 输出，例如：
> "你的调整每个 outcome 不得超过 base rate 的 ±5%，且必须用 ≥2 条可量化证据解释。如果证据不足，输出 base rate 原值。"

---

## Part 3: 足球预测的理论天花板 —— 实话说

学术文献（Buchdahl, Boshnakov, Constantinou et al. 2018-2024）共识：

| 指标 | 学术上限 | 顶级商业 (Pinnacle/538) | 你现在 | Spec 目标 |
|---|---|---|---|---|
| 1X2 accuracy | ~55-56% | ~52-55% | **50.6%** | 未写 |
| Mean Brier (3-class, ÷K) | ~0.17 | ~0.18-0.20 | **0.23–0.70（取决于公式）** | ≤0.20 |
| Log loss | ~0.95 | ~1.00 | 未报 | 未写 |

### 关键事实

1. **Vegas 跟学术 SOTA 差不多** —— bookmaker 也雇顶级数据科学家。要"beat the bookmaker"在长期是 ~1pp 的 edge，统计上要 1000+ 场比赛才检测得到。**64 场 WC 比赛根本不够**。
2. **足球有 ~5-8% 的"纯偶然门" floor**（NBA ~3%，股票 ~30%+）。原因：
   - 一场比赛平均才 ~2.6 个进球的离散事件，方差大
   - 红牌、点球、VAR 都是 high-impact low-frequency 事件
   - 球员临场组合变化大（首发名单、伤停补时）
3. **Draws 是 1X2 模型最大的敌人** —— 26% 的 base rate，但没有强 signal 能可靠预测。所有学术模型在 draw 上都 underperform。
4. **WC 比常规联赛更难预测**：小组赛末轮策略性踢平、俱乐部 → 国家队角色转换、"国家队默契"难量化。

### 所以你的算法

**理论上能从 ~0.23 提到 ~0.18-0.20**，accuracy 从 50.6% 提到 ~53-55%。  
**不可能**做到 60% accuracy 或 0.10 Brier —— 那是 algorithm-physics 不允许的。

---

## Part 4: 对营销策略的含义

### 路线选择矩阵

| 营销路线 | 可行性 | 关键风险 |
|---|---|---|
| **"AI beats the bookmaker"** | ⚠️ 高风险 | 即使工程问题修好，跟 Vegas 的 edge 是 1pp 级别。64 场 WC 测不出统计显著性。一旦预测错几场被截图，credibility 立刻崩。 |
| **"Smarter than your friends" (fan engagement)** | ✅ 强 | 50-55% accuracy 比朋友圈直觉好不少；UGC mechanics（Remix/Duel/Bracket）才是真正的护城河。 |
| **"Best explanation, not best prediction"** | ✅ 最强 | Claude 4-role 架构本身就是 interpretability 武器。讲清楚"为什么"比讲对"是什么"在 C 端价值更高 —— 这就是 538 + Nate Silver 走通过的剧本。 |
| **"Tipster / serious bettors tool"** | ❌ 不要做 | 这群人会比对 Pinnacle 实盘，期望 5%+ EV ROI。你给不到。 |

### 推荐叙事

> **"We don't predict the future. We tell you what makes the future more likely than not."**

具体抓手：
- **主打 Divergence Analyst** ——"我们告诉你市场、模型、和群体什么时候不同意，以及为什么"。这是 spec 里独有的差异化，竞品没有。
- **主打 Remix Mode** —— UGC 才是 viral 的最大杠杆。让用户自己改预测，事后看 Brier 对比。这跟模型本身准确率脱钩。
- **Landing page 不要放 accuracy/Brier 数字** —— 一旦 underperform 会反噬。改用"prediction streak"、"agreement with experts"、"surprising calls" 等 narrative 指标。
- **做一个"watch us be wrong" transparency dashboard** —— 主动 own 错误，反而建立信任。538 走通的路。

### 4 周行动顺序

**Week 1**（工程 fix）：calibration layer 接入 + Claude 权重上限 + decay_factor 调整 + bootstrap CI on backtest

**Week 2**（验证）：重跑 backtest 在 500+ 比赛样本上，确认 mean Brier < 0.20。若没到，针对单一 outcome（最可能是 draw）专门做 calibration

**Week 3**（叙事重写）：landing page 从"accuracy"切换到"explanation + UGC"。准备 PR：与某体育媒体合作做"AI vs Football Expert" 真人对比

**Week 4**（产品上线）：Remix/Duel 上线 —— 真正的 viral loop，跟模型准确率脱钩

---

## 总结：你最需要带走的三句话

1. **0.698 不是足球随机性的问题，是工程问题**。最可能是 calibration 没接 + Claude 权重过高 + Dixon-Coles 国际队样本太少这三件事的叠加。修好能到 Vegas 水平。

2. **足球预测的物理天花板是真实的**：accuracy 55-56%，Brier 0.17-0.18。你不可能突破这个上限 —— 但你也不需要突破。

3. **"Beat the bookmaker"是错的营销方向**，"Best explanation + UGC + transparency" 才对。你的 spec 已经把架构做对了，只是 landing page 的 narrative 还没对齐。

---

*完整代码诊断 + fix 优先级见 `scoutedge_wc2026_prediction_system.md` 对应 section 引用。*
