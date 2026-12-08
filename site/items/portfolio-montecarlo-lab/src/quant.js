/**
 * Quantitative Portfolio Analytics, Monte Carlo GBM Simulator,
 * Markowitz Efficient Frontier, and CSV Returns Parser.
 */

export function mulberry32(seed = 20261126) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createNormalSampler(rng) {
  let spare = null;
  return function nextGaussian() {
    if (spare !== null) {
      const val = spare;
      spare = null;
      return val;
    }
    let u = 0;
    let v = 0;
    while (u <= 1e-12) u = rng();
    while (v <= 1e-12) v = rng();
    const mag = Math.sqrt(-2.0 * Math.log(u));
    spare = mag * Math.sin(2.0 * Math.PI * v);
    return mag * Math.cos(2.0 * Math.PI * v);
  };
}

export function percentile(sortedArr, p) {
  if (!sortedArr.length) return 0;
  const idx = (sortedArr.length - 1) * Math.max(0, Math.min(1, p));
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sortedArr[lo];
  const frac = idx - lo;
  return sortedArr[lo] * (1 - frac) + sortedArr[hi] * frac;
}

export function normalizeWeights(rawWeights = []) {
  const clean = rawWeights.map((v) => Math.max(0, Number(v) || 0));
  const sum = clean.reduce((acc, v) => acc + v, 0);
  if (sum <= 0) {
    const eq = clean.length ? 1 / clean.length : 0;
    return clean.map(() => eq);
  }
  return clean.map((v) => v / sum);
}

export function applyStressScenario(assets, corrMatrix, scenario) {
  if (!scenario || scenario.id === 'baseline') {
    return {
      assets: assets.map((a) => ({ ...a })),
      corrMatrix: corrMatrix.map((row) => [...row])
    };
  }

  const stressedAssets = assets.map((a) => {
    const isCashLike = a.volatility < 0.02;
    return {
      ...a,
      expectedReturn: isCashLike
        ? Math.max(0.005, a.expectedReturn + scenario.returnShift * 0.25)
        : a.expectedReturn + scenario.returnShift,
      volatility: isCashLike
        ? a.volatility * Math.min(1.15, scenario.volMultiplier)
        : Math.max(0.01, a.volatility * scenario.volMultiplier)
    };
  });

  const n = corrMatrix.length;
  const stressedCorr = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      if (i === j) return 1.0;
      const base = corrMatrix[i][j];
      return Math.max(-0.92, Math.min(0.95, base + scenario.corrShift));
    })
  );

  return { assets: stressedAssets, corrMatrix: stressedCorr };
}

export function buildCovarianceMatrix(assets, corrMatrix) {
  const n = assets.length;
  const cov = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const rho = i === j ? 1.0 : (corrMatrix[i]?.[j] ?? 0);
      cov[i][j] = rho * assets[i].volatility * assets[j].volatility;
    }
  }
  return cov;
}

/**
 * Compute portfolio return, volatility, Sharpe ratio, diversification ratio, and risk contributions.
 */
export function analyzePortfolio({ assets, corrMatrix, weights, riskFreeRate = 0.025 }) {
  const w = normalizeWeights(weights);
  const n = assets.length;
  const cov = buildCovarianceMatrix(assets, corrMatrix);

  let expectedReturn = 0;
  let weightedAvgVol = 0;
  let hhi = 0;

  for (let i = 0; i < n; i++) {
    expectedReturn += w[i] * assets[i].expectedReturn;
    weightedAvgVol += w[i] * assets[i].volatility;
    hhi += w[i] * w[i];
  }

  // Sigma * w
  const sigmaW = Array(n).fill(0);
  let variance = 0;
  for (let i = 0; i < n; i++) {
    let rowDot = 0;
    for (let j = 0; j < n; j++) {
      rowDot += cov[i][j] * w[j];
    }
    sigmaW[i] = rowDot;
    variance += w[i] * rowDot;
  }

  const volatility = Math.sqrt(Math.max(0, variance));
  const sharpeRatio = volatility > 1e-8 ? (expectedReturn - riskFreeRate) / volatility : 0;
  const diversificationRatio = volatility > 1e-8 ? weightedAvgVol / volatility : 1;
  const effectiveAssets = hhi > 0 ? 1 / hhi : 0;

  // Marginal & Percentage Risk Contribution
  const riskContributions = assets.map((asset, i) => {
    const mrc = volatility > 1e-8 ? sigmaW[i] / volatility : 0;
    const rc = w[i] * mrc;
    const pctRisk = volatility > 1e-8 ? rc / volatility : w[i];
    return {
      id: asset.id,
      name: asset.name,
      shortName: asset.shortName || asset.name,
      color: asset.color,
      weight: w[i],
      mrc,
      rc,
      pctRisk
    };
  });

  // Parametric 1-Year 95% VaR (expressed as loss fraction; negative means gain even at 5th pct)
  const z95 = 1.64485;
  const parametricVaR95 = -(expectedReturn - z95 * volatility);

  return {
    weights: w,
    expectedReturn,
    volatility,
    sharpeRatio,
    diversificationRatio,
    effectiveAssets,
    hhi,
    parametricVaR95,
    riskContributions
  };
}

/**
 * Run Geometric Brownian Motion (GBM) Monte Carlo simulation with monthly steps and DCA contributions.
 */
export function runMonteCarloSimulation({
  expectedReturn,
  volatility,
  initialCapital = 100000,
  monthlyContribution = 3000,
  horizonYears = 10,
  numSimulations = 1000,
  targetWealth = 800000,
  seed = 20261126
}) {
  const years = Math.max(1, Math.min(40, Math.round(horizonYears)));
  const sims = Math.max(50, Math.min(5000, Math.round(numSimulations)));
  const dt = 1 / 12;
  const sqrtDt = Math.sqrt(dt);
  const driftStep = (expectedReturn - 0.5 * volatility * volatility) * dt;
  const volStep = volatility * sqrtDt;

  const rng = mulberry32(seed);
  const randn = createNormalSampler(rng);

  // Store wealth at year checkpoints [0..years] for all sims
  const yearlyWealth = Array.from({ length: years + 1 }, () => new Float64Array(sims));
  const terminalWealths = new Float64Array(sims);
  const terminalNavs = new Float64Array(sims);
  const oneYearReturns = new Float64Array(sims);
  const maxDrawdowns = new Float64Array(sims);

  const sampleCount = Math.min(24, sims);
  const samplePaths = Array.from({ length: sampleCount }, () => Array(years + 1).fill(initialCapital));

  for (let s = 0; s < sims; s++) {
    let wealth = initialCapital;
    let nav = 1.0;
    let peakNav = 1.0;
    let maxDd = 0;

    yearlyWealth[0][s] = wealth;
    if (s < sampleCount) samplePaths[s][0] = wealth;

    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        const z = randn();
        const growthFactor = Math.exp(driftStep + volStep * z);
        wealth = wealth * growthFactor + monthlyContribution;
        nav *= growthFactor;
        if (nav > peakNav) peakNav = nav;
        const dd = (peakNav - nav) / peakNav;
        if (dd > maxDd) maxDd = dd;
      }
      yearlyWealth[y][s] = wealth;
      if (s < sampleCount) samplePaths[s][y] = wealth;
      if (y === 1) oneYearReturns[s] = nav - 1;
    }

    terminalWealths[s] = wealth;
    terminalNavs[s] = nav;
    maxDrawdowns[s] = maxDd;
  }

  const totalContributed = initialCapital + monthlyContribution * 12 * years;

  // Build fan trajectories by year
  const timeline = [];
  for (let y = 0; y <= years; y++) {
    const sorted = Array.from(yearlyWealth[y]).sort((a, b) => a - b);
    timeline.push({
      year: y,
      contributed: initialCapital + monthlyContribution * 12 * y,
      p5: percentile(sorted, 0.05),
      p25: percentile(sorted, 0.25),
      p50: percentile(sorted, 0.5),
      p75: percentile(sorted, 0.75),
      p95: percentile(sorted, 0.95)
    });
  }

  const sortedTerminal = Array.from(terminalWealths).sort((a, b) => a - b);
  const sortedNavs = Array.from(terminalNavs).sort((a, b) => a - b);
  const sorted1Y = Array.from(oneYearReturns).sort((a, b) => a - b);
  const sortedDD = Array.from(maxDrawdowns).sort((a, b) => a - b);

  const meanTerminal = sortedTerminal.reduce((acc, v) => acc + v, 0) / sims;
  const p5 = percentile(sortedTerminal, 0.05);
  const p25 = percentile(sortedTerminal, 0.25);
  const p50 = percentile(sortedTerminal, 0.5);
  const p75 = percentile(sortedTerminal, 0.75);
  const p95 = percentile(sortedTerminal, 0.95);

  const tailCount = Math.max(1, Math.floor(sims * 0.05));
  const terminalCVaR95 =
    sortedTerminal.slice(0, tailCount).reduce((acc, v) => acc + v, 0) / tailCount;

  const oneYearVaR95 = -percentile(sorted1Y, 0.05);
  const oneYearCVaR95 =
    -(sorted1Y.slice(0, tailCount).reduce((acc, v) => acc + v, 0) / tailCount);

  const goalHits = sortedTerminal.filter((v) => v >= targetWealth).length;
  const lossHits = sortedTerminal.filter((v) => v < totalContributed).length;

  const medianNav = percentile(sortedNavs, 0.5);
  const cagrP50 = Math.pow(Math.max(1e-6, medianNav), 1 / years) - 1;

  // Build terminal wealth histogram (clipped at P98 for clean visual readability)
  const binCount = 16;
  const minBin = sortedTerminal[0];
  const maxBin = Math.max(minBin + 1, percentile(sortedTerminal, 0.98));
  const step = (maxBin - minBin) / binCount;
  const bins = Array.from({ length: binCount }, (_, i) => ({
    x0: minBin + i * step,
    x1: minBin + (i + 1) * step,
    count: 0
  }));

  for (const w of sortedTerminal) {
    const idx = Math.min(binCount - 1, Math.max(0, Math.floor((w - minBin) / step)));
    bins[idx].count += 1;
  }

  return {
    years,
    numSimulations: sims,
    totalContributed,
    targetWealth,
    timeline,
    samplePaths,
    terminal: {
      mean: meanTerminal,
      p5,
      p25,
      p50,
      p75,
      p95,
      cvar95: terminalCVaR95,
      goalSuccessProb: goalHits / sims,
      lossProb: lossHits / sims
    },
    risk: {
      cagrP50,
      medianMaxDrawdown: percentile(sortedDD, 0.5),
      p95MaxDrawdown: percentile(sortedDD, 0.95),
      oneYearVaR95,
      oneYearCVaR95
    },
    histogram: {
      min: minBin,
      max: maxBin,
      bins
    }
  };
}

/**
 * Sample feasible portfolios and refine Max-Sharpe & Min-Volatility points on the Markowitz Efficient Frontier.
 */
export function computeEfficientFrontier({
  assets,
  corrMatrix,
  riskFreeRate = 0.025,
  sampleCount = 420
}) {
  const n = assets.length;
  const rng = mulberry32(42077);
  const points = [];

  const evaluate = (wRaw) => {
    const res = analyzePortfolio({ assets, corrMatrix, weights: wRaw, riskFreeRate });
    return {
      weights: res.weights,
      expectedReturn: res.expectedReturn,
      volatility: res.volatility,
      sharpeRatio: res.sharpeRatio
    };
  };

  // Single-asset corners + equal weight
  for (let i = 0; i < n; i++) {
    const w = Array(n).fill(0);
    w[i] = 1;
    points.push(evaluate(w));
  }
  points.push(evaluate(Array(n).fill(1)));

  // Random feasible portfolios with multi-scale sparsity to span interior and edges
  for (let s = 0; s < sampleCount; s++) {
    const power = s % 3 === 0 ? 3.2 : s % 3 === 1 ? 1.5 : 0.7;
    const raw = Array.from({ length: n }, () => Math.pow(-Math.log(Math.max(1e-9, rng())), power));
    points.push(evaluate(raw));
  }

  // Coordinate-ascent refinement helper for Max Sharpe & Min Vol
  const refine = (startWeights, objectiveFn) => {
    let bestW = [...startWeights];
    let bestEval = evaluate(bestW);
    let bestScore = objectiveFn(bestEval);

    const stepSizes = [0.08, 0.04, 0.015, 0.005];
    for (const step of stepSizes) {
      let improved = true;
      let iter = 0;
      while (improved && iter < 24) {
        improved = false;
        iter++;
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (i === j || bestW[j] <= 0) continue;
            const delta = Math.min(step, bestW[j]);
            const cand = [...bestW];
            cand[i] += delta;
            cand[j] -= delta;
            const ev = evaluate(cand);
            const sc = objectiveFn(ev);
            if (sc > bestScore + 1e-7) {
              bestW = ev.weights;
              bestEval = ev;
              bestScore = sc;
              improved = true;
            }
          }
        }
      }
    }
    return bestEval;
  };

  let initMaxSharpe = points[0];
  let initMinVol = points[0];
  for (const p of points) {
    if (p.sharpeRatio > initMaxSharpe.sharpeRatio) initMaxSharpe = p;
    if (p.volatility < initMinVol.volatility) initMinVol = p;
  }

  const maxSharpe = refine(initMaxSharpe.weights, (e) => e.sharpeRatio);
  const minVol = refine(initMinVol.weights, (e) => -e.volatility);
  points.push(maxSharpe, minVol);

  // Extract upper efficient frontier envelope starting from minVol
  const sortedByVol = [...points].sort((a, b) => a.volatility - b.volatility);
  const frontierCurve = [];
  let maxRetSoFar = -Infinity;
  for (const p of sortedByVol) {
    if (p.volatility < minVol.volatility - 1e-5) continue;
    if (p.expectedReturn > maxRetSoFar + 0.0004) {
      frontierCurve.push(p);
      maxRetSoFar = p.expectedReturn;
    }
  }

  return {
    cloud: points,
    frontierCurve,
    maxSharpe,
    minVol
  };
}

/**
 * Parse a CSV string of historical asset returns into assets[] and empirical corrMatrix[][].
 */
export function parseReturnsCSV(csvText) {
  const lines = String(csvText || '')
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 4) {
    throw new Error('CSV 至少需要包含表头与 3 行以上历史收益率数据');
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  const firstDataRow = lines[1].split(',').map((v) => v.trim());

  // Determine whether column 0 is a date/period column
  const firstColIsLabel = Number.isNaN(Number(firstDataRow[0]));
  const startCol = firstColIsLabel ? 1 : 0;
  const assetNames = headers.slice(startCol);

  if (assetNames.length < 2) {
    throw new Error('CSV 至少需要 2 列资产收益率数据');
  }

  // Detect frequency from date strings if present
  let periodsPerYear = 12;
  if (firstColIsLabel) {
    const sampleDate = firstDataRow[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(sampleDate)) periodsPerYear = 252;
    else if (/^\d{4}-\d{2}$/.test(sampleDate)) periodsPerYear = 12;
    else if (/^\d{4}$/.test(sampleDate)) periodsPerYear = 1;
  }

  const series = assetNames.map(() => []);
  for (let r = 1; r < lines.length; r++) {
    const cols = lines[r].split(',').map((v) => v.trim());
    const rowVals = [];
    let valid = true;
    for (let c = 0; c < assetNames.length; c++) {
      const val = Number(cols[startCol + c]);
      if (Number.isNaN(val)) {
        valid = false;
        break;
      }
      rowVals.push(val);
    }
    if (valid) {
      rowVals.forEach((v, idx) => series[idx].push(v));
    }
  }

  const obs = series[0].length;
  if (obs < 3) {
    throw new Error('有效数值样本行数不足（至少 3 行）');
  }

  const palette = ['#2563eb', '#7c3aed', '#e11d48', '#059669', '#d97706', '#0891b2', '#64748b', '#db2777'];
  const means = series.map((arr) => arr.reduce((a, b) => a + b, 0) / obs);
  const stds = series.map((arr, idx) => {
    const m = means[idx];
    const variance = arr.reduce((acc, v) => acc + (v - m) ** 2, 0) / (obs - 1);
    return Math.sqrt(Math.max(1e-10, variance));
  });

  const assets = assetNames.map((name, idx) => ({
    id: `csv_${idx}`,
    name,
    shortName: name.slice(0, 10),
    color: palette[idx % palette.length],
    expectedReturn: means[idx] * periodsPerYear,
    volatility: stds[idx] * Math.sqrt(periodsPerYear)
  }));

  const n = assets.length;
  const corrMatrix = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        corrMatrix[i][j] = 1.0;
      } else {
        let covSum = 0;
        for (let k = 0; k < obs; k++) {
          covSum += (series[i][k] - means[i]) * (series[j][k] - means[j]);
        }
        const corr = covSum / ((obs - 1) * stds[i] * stds[j]);
        corrMatrix[i][j] = Math.max(-0.99, Math.min(0.99, corr));
      }
    }
  }

  return { assets, corrMatrix, observations: obs, periodsPerYear };
}

/**
 * Generate AI-style portfolio risk & allocation diagnostics + exportable Markdown report.
 */
export function generatePortfolioDiagnosis({ portfolio, simulation, frontier, scenario, riskFreeRate }) {
  const insights = [];

  // 1. Sharpe efficiency vs Max Sharpe frontier
  const sharpeGap = frontier.maxSharpe.sharpeRatio - portfolio.sharpeRatio;
  if (sharpeGap <= 0.08) {
    insights.push({
      level: 'good',
      title: '风险调整收益处于有效前沿附近',
      detail: `当前夏普比率 ${portfolio.sharpeRatio.toFixed(2)}，非常接近理论最优切点（${frontier.maxSharpe.sharpeRatio.toFixed(2)}），单位风险回报效率高。`
    });
  } else {
    insights.push({
      level: 'warn',
      title: '组合位于有效前沿下方，存在优化空间',
      detail: `当前夏普比率 ${portfolio.sharpeRatio.toFixed(2)}，低于有效前沿最大夏普点（${frontier.maxSharpe.sharpeRatio.toFixed(2)}），可点击「一键应用最大夏普配比」观察风险收益跃升。`
    });
  }

  // 2. Concentration & Risk Contribution dominance
  const topRisk = [...portfolio.riskContributions].sort((a, b) => b.pctRisk - a.pctRisk)[0];
  if (topRisk && topRisk.pctRisk >= 0.6) {
    insights.push({
      level: 'risk',
      title: `风险高度集中于单一资产：${topRisk.shortName}`,
      detail: `尽管「${topRisk.shortName}」资金权重为 ${(topRisk.weight * 100).toFixed(1)}%，却贡献了组合 ${(topRisk.pctRisk * 100).toFixed(1)}% 的总波动风险（典型“权重分散但风险集中”现象）。`
    });
  } else if (portfolio.diversificationRatio >= 1.25) {
    insights.push({
      level: 'good',
      title: '多资产低相关性显著降低了整体波动',
      detail: `分散化比率达 ${portfolio.diversificationRatio.toFixed(2)}x，低/负相关资产（如国债与黄金）有效抵消了约 ${((1 - 1 / portfolio.diversificationRatio) * 100).toFixed(0)}% 的独立资产波动。`
    });
  }

  // 3. Drawdown stress warning
  if (simulation.risk.p95MaxDrawdown >= 0.35) {
    insights.push({
      level: 'risk',
      title: '极端回撤压力较大（P95 回撤超 35%）',
      detail: `在 ${simulation.years} 年模拟路径中，最坏 5% 情景下的策略最大回撤高达 ${(simulation.risk.p95MaxDrawdown * 100).toFixed(1)}%，需确认心理承受力与流动性安排。`
    });
  } else {
    insights.push({
      level: 'good',
      title: '回撤控制处于相对稳健区间',
      detail: `中位最大回撤 ${(simulation.risk.medianMaxDrawdown * 100).toFixed(1)}%，P95 极端情景最大回撤 ${(simulation.risk.p95MaxDrawdown * 100).toFixed(1)}%。`
    });
  }

  // 4. Goal Achievement Probability
  const goalPct = simulation.terminal.goalSuccessProb * 100;
  if (goalPct >= 75) {
    insights.push({
      level: 'good',
      title: `财富目标达成概率较高（${goalPct.toFixed(1)}%）`,
      detail: `P50 期末中位财富预计达 ¥${Math.round(simulation.terminal.p50).toLocaleString()}，高出设定目标 ¥${Math.round(simulation.targetWealth).toLocaleString()}。`
    });
  } else if (goalPct >= 45) {
    insights.push({
      level: 'warn',
      title: `财富目标达成概率居中（${goalPct.toFixed(1)}%）`,
      detail: `可考虑适度提高每月定投金额、拉长投资年限，或在可承受波动内提升组合夏普效率。`
    });
  } else {
    insights.push({
      level: 'risk',
      title: `当前配置较难实现目标财富（仅 ${goalPct.toFixed(1)}%）`,
      detail: `在当前本金、定投与预期收益下，期末中位财富约 ¥${Math.round(simulation.terminal.p50).toLocaleString()}，建议调低目标预期或增加定投/权益敞口。`
    });
  }

  const markdownReport = [
    `# QuantPulse 投资组合风险分析与蒙特卡洛诊断报告`,
    `- **市场情景**：${scenario.label} ｜ **无风险利率**：${(riskFreeRate * 100).toFixed(1)}%`,
    `- **投资期限**：${simulation.years} 年 ｜ **累计投入本金**：¥${Math.round(simulation.totalContributed).toLocaleString()} ｜ **蒙特卡洛路径**：${simulation.numSimulations} 条`,
    '',
    '## 1. 核心风险收益指标',
    `| 指标 | 当前组合 | 有效前沿最大夏普点 |`,
    `| --- | --- | --- |`,
    `| 预期年化收益率 | ${(portfolio.expectedReturn * 100).toFixed(2)}% | ${(frontier.maxSharpe.expectedReturn * 100).toFixed(2)}% |`,
    `| 年化波动率 | ${(portfolio.volatility * 100).toFixed(2)}% | ${(frontier.maxSharpe.volatility * 100).toFixed(2)}% |`,
    `| 夏普比率 (Sharpe) | ${portfolio.sharpeRatio.toFixed(2)} | ${frontier.maxSharpe.sharpeRatio.toFixed(2)} |`,
    `| 分散化比率 / 有效资产数 | ${portfolio.diversificationRatio.toFixed(2)}x / ${portfolio.effectiveAssets.toFixed(1)} | — |`,
    `| 1年期 VaR(95%) / CVaR(95%) | ${(simulation.risk.oneYearVaR95 * 100).toFixed(1)}% / ${(simulation.risk.oneYearCVaR95 * 100).toFixed(1)}% | — |`,
    '',
    '## 2. 资产权重与风险贡献分解',
    `| 资产 | 资金权重 | 风险贡献占比 (%RC) |`,
    `| --- | --- | --- |`,
    ...portfolio.riskContributions.map(
      (r) => `| ${r.name} | ${(r.weight * 100).toFixed(1)}% | ${(r.pctRisk * 100).toFixed(1)}% |`
    ),
    '',
    '## 3. 蒙特卡洛期末财富分布',
    `- **P5（极端悲观）**：¥${Math.round(simulation.terminal.p5).toLocaleString()}`,
    `- **P50（中位预期）**：¥${Math.round(simulation.terminal.p50).toLocaleString()}（中位策略 CAGR ${(simulation.risk.cagrP50 * 100).toFixed(2)}%）`,
    `- **P95（乐观上限）**：¥${Math.round(simulation.terminal.p95).toLocaleString()}`,
    `- **目标财富达成概率**：${goalPct.toFixed(1)}% ｜ **期末跌破总本金概率**：${(simulation.terminal.lossProb * 100).toFixed(1)}%`,
    '',
    '## 4. AI 配置诊断建议',
    ...insights.map((ins) => `- **${ins.title}**：${ins.detail}`)
  ].join('\n');

  return { insights, markdownReport };
}
