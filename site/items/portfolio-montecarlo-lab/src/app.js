import {
  DEFAULT_ASSETS,
  DEFAULT_CORR_MATRIX,
  STRATEGY_PRESETS,
  STRESS_SCENARIOS,
  SAMPLE_CSV_CONTENT
} from './presets.js';
import {
  analyzePortfolio,
  applyStressScenario,
  runMonteCarloSimulation,
  computeEfficientFrontier,
  parseReturnsCSV,
  generatePortfolioDiagnosis,
  normalizeWeights
} from './quant.js';
import {
  formatMoneyCompact,
  formatPct,
  renderMonteCarloFanChart,
  renderEfficientFrontierChart,
  renderTerminalHistogram,
  renderRiskContributionChart,
  renderCorrelationHeatmap
} from './charts.js';

const state = {
  isCustomCSV: false,
  baseAssets: DEFAULT_ASSETS.map((a) => ({ ...a })),
  baseCorr: DEFAULT_CORR_MATRIX.map((r) => [...r]),
  rawWeights: [...STRATEGY_PRESETS[0].weights],
  activePresetId: STRATEGY_PRESETS[0].id,
  scenarioId: 'baseline',
  initialCapital: 100000,
  monthlyContribution: 3000,
  horizonYears: 10,
  targetWealth: 750000,
  riskFreeRate: 0.025,
  numSimulations: 1000,
  seed: 20261126,
  cachedFrontierKey: '',
  cachedFrontier: null,
  lastReport: ''
};

const els = {
  presetContainer: document.getElementById('preset-container'),
  assetSourceSubtitle: document.getElementById('asset-source-subtitle'),
  rawWeightSum: document.getElementById('raw-weight-sum'),
  assetList: document.getElementById('asset-list'),
  stressGrid: document.getElementById('stress-grid'),

  simInitial: document.getElementById('sim-initial'),
  simMonthly: document.getElementById('sim-monthly'),
  simYears: document.getElementById('sim-years'),
  simTarget: document.getElementById('sim-target'),
  simRf: document.getElementById('sim-rf'),
  simPaths: document.getElementById('sim-paths'),

  btnNormalize: document.getElementById('btn-normalize'),
  btnOptSharpe: document.getElementById('btn-opt-sharpe'),
  btnOptMinVol: document.getElementById('btn-opt-minvol'),
  btnEqualWeight: document.getElementById('btn-equal-weight'),
  btnResample: document.getElementById('btn-resample'),
  btnCopyReport: document.getElementById('btn-copy-report'),
  btnDownloadReport: document.getElementById('btn-download-report'),
  btnTheme: document.getElementById('btn-theme'),
  csvUpload: document.getElementById('csv-upload'),
  btnSampleCsv: document.getElementById('btn-sample-csv'),
  btnResetDefault: document.getElementById('btn-reset-default'),

  kpiRet: document.getElementById('kpi-ret'),
  kpiCagr: document.getElementById('kpi-cagr'),
  kpiRetPill: document.getElementById('kpi-ret-pill'),
  kpiVol: document.getElementById('kpi-vol'),
  kpiDiv: document.getElementById('kpi-div'),
  kpiVolPill: document.getElementById('kpi-vol-pill'),
  kpiSharpe: document.getElementById('kpi-sharpe'),
  kpiMaxSharpe: document.getElementById('kpi-max-sharpe'),
  kpiSharpePill: document.getElementById('kpi-sharpe-pill'),
  kpiGoalProb: document.getElementById('kpi-goal-prob'),
  kpiDdSub: document.getElementById('kpi-dd-sub'),
  kpiGoalPill: document.getElementById('kpi-goal-pill'),

  mcSeedBadge: document.getElementById('mc-seed-badge'),
  mcFanContainer: document.getElementById('mc-fan-container'),
  statPrincipal: document.getElementById('stat-principal'),
  statP50: document.getElementById('stat-p50'),
  statP5: document.getElementById('stat-p5'),
  statVar: document.getElementById('stat-var'),

  efContainer: document.getElementById('ef-container'),
  histContainer: document.getElementById('hist-container'),
  rcContainer: document.getElementById('rc-container'),
  corrContainer: document.getElementById('corr-container'),
  insightsList: document.getElementById('insights-list'),
  reportPreview: document.getElementById('report-preview'),
  toast: document.getElementById('toast')
};

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderPresets() {
  if (state.isCustomCSV) {
    els.presetContainer.innerHTML = '<span class="pill pill-info">当前使用自定义 CSV 资产数据</span>';
    return;
  }
  els.presetContainer.innerHTML = STRATEGY_PRESETS.map(
    (p) => `
      <button
        type="button"
        class="preset-chip ${p.id === state.activePresetId ? 'active' : ''}"
        data-preset="${p.id}"
        title="${escapeHtml(p.description)}"
      >${escapeHtml(p.label)}</button>`
  ).join('');

  els.presetContainer.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = STRATEGY_PRESETS.find((p) => p.id === btn.dataset.preset);
      if (!preset) return;
      state.activePresetId = preset.id;
      state.rawWeights = [...preset.weights];
      renderPresets();
      renderAssetControls();
      recomputeAndRender();
      showToast(`已切换策略模板：${preset.label}`);
    });
  });
}

function renderStressButtons() {
  els.stressGrid.innerHTML = Object.values(STRESS_SCENARIOS)
    .map(
      (sc) => `
      <button
        type="button"
        class="stress-btn ${sc.id === state.scenarioId ? 'active' : ''}"
        data-scenario="${sc.id}"
      >
        <strong>${escapeHtml(sc.label)}</strong>
        <span>${escapeHtml(sc.description)}</span>
      </button>`
    )
    .join('');

  els.stressGrid.querySelectorAll('.stress-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scenarioId = btn.dataset.scenario;
      renderStressButtons();
      renderAssetControls();
      recomputeAndRender();
    });
  });
}

function getEffectiveMarketData() {
  const scenario = STRESS_SCENARIOS[state.scenarioId] || STRESS_SCENARIOS.baseline;
  const { assets, corrMatrix } = applyStressScenario(state.baseAssets, state.baseCorr, scenario);
  return { assets, corrMatrix, scenario };
}

function renderAssetControls() {
  const { assets } = getEffectiveMarketData();
  const normW = normalizeWeights(state.rawWeights);

  els.assetList.innerHTML = assets
    .map((asset, idx) => {
      const raw = state.rawWeights[idx] ?? 0;
      const normPct = (normW[idx] * 100).toFixed(1);
      return `
        <div class="asset-row">
          <div class="asset-row-top">
            <span class="asset-title">
              <i class="dot-inline" style="background:${asset.color}"></i>
              ${escapeHtml(asset.name)}
            </span>
            <span class="asset-meta">μ ${(asset.expectedReturn * 100).toFixed(1)}% · σ ${(asset.volatility * 100).toFixed(1)}%</span>
          </div>
          <div class="asset-controls">
            <input type="range" min="0" max="100" step="1" value="${raw}" data-idx="${idx}" class="w-range" aria-label="${escapeHtml(asset.name)}权重滑块" />
            <input type="number" min="0" max="100" step="1" value="${raw}" data-idx="${idx}" class="asset-num-input w-num" aria-label="${escapeHtml(asset.name)}权重数值" />
            <span class="asset-norm-tag" data-norm-idx="${idx}">${normPct}%</span>
          </div>
        </div>
      `;
    })
    .join('');

  const handleWeightEdit = (idx, value) => {
    const clean = Math.max(0, Math.min(100, Number(value) || 0));
    state.rawWeights[idx] = clean;
    state.activePresetId = null;

    const rangeEl = els.assetList.querySelector(`.w-range[data-idx="${idx}"]`);
    const numEl = els.assetList.querySelector(`.w-num[data-idx="${idx}"]`);
    if (rangeEl && Number(rangeEl.value) !== clean) rangeEl.value = clean;
    if (numEl && Number(numEl.value) !== clean) numEl.value = clean;

    updateWeightSummaryLabels();
    renderPresets();
    recomputeAndRender();
  };

  els.assetList.querySelectorAll('.w-range').forEach((el) => {
    el.addEventListener('input', (e) => handleWeightEdit(Number(e.target.dataset.idx), e.target.value));
  });
  els.assetList.querySelectorAll('.w-num').forEach((el) => {
    el.addEventListener('input', (e) => handleWeightEdit(Number(e.target.dataset.idx), e.target.value));
  });

  updateWeightSummaryLabels();
}

function updateWeightSummaryLabels() {
  const sum = state.rawWeights.reduce((a, b) => a + (Number(b) || 0), 0);
  els.rawWeightSum.textContent = `${sum.toFixed(0)}%`;
  els.rawWeightSum.style.color = Math.abs(sum - 100) < 0.5 ? 'var(--pos)' : 'var(--warn)';

  const normW = normalizeWeights(state.rawWeights);
  normW.forEach((w, idx) => {
    const tag = els.assetList.querySelector(`[data-norm-idx="${idx}"]`);
    if (tag) tag.textContent = `${(w * 100).toFixed(1)}%`;
  });
}

function getOrComputeFrontier(assets, corrMatrix) {
  const key = `${state.isCustomCSV ? 'csv' : 'def'}_${state.scenarioId}_${state.riskFreeRate.toFixed(4)}_${assets.length}`;
  if (state.cachedFrontierKey !== key || !state.cachedFrontier) {
    state.cachedFrontier = computeEfficientFrontier({
      assets,
      corrMatrix,
      riskFreeRate: state.riskFreeRate,
      sampleCount: 420
    });
    state.cachedFrontierKey = key;
  }
  return state.cachedFrontier;
}

function recomputeAndRender() {
  const { assets, corrMatrix, scenario } = getEffectiveMarketData();

  const portfolio = analyzePortfolio({
    assets,
    corrMatrix,
    weights: state.rawWeights,
    riskFreeRate: state.riskFreeRate
  });

  const frontier = getOrComputeFrontier(assets, corrMatrix);

  const simulation = runMonteCarloSimulation({
    expectedReturn: portfolio.expectedReturn,
    volatility: portfolio.volatility,
    initialCapital: state.initialCapital,
    monthlyContribution: state.monthlyContribution,
    horizonYears: state.horizonYears,
    numSimulations: state.numSimulations,
    targetWealth: state.targetWealth,
    seed: state.seed
  });

  const diagnosis = generatePortfolioDiagnosis({
    portfolio,
    simulation,
    frontier,
    scenario,
    riskFreeRate: state.riskFreeRate
  });
  state.lastReport = diagnosis.markdownReport;

  // KPI Cards
  els.kpiRet.textContent = formatPct(portfolio.expectedReturn, 2);
  els.kpiCagr.textContent = `模拟中位 CAGR ${formatPct(simulation.risk.cagrP50, 2)}`;
  els.kpiRetPill.className = `pill ${portfolio.expectedReturn >= 0.08 ? 'pill-pos' : portfolio.expectedReturn >= 0.045 ? 'pill-info' : 'pill-warn'}`;
  els.kpiRetPill.textContent =
    portfolio.expectedReturn >= 0.085 ? '积极成长收益' : portfolio.expectedReturn >= 0.05 ? '平衡稳健收益' : '防守低波收益';

  els.kpiVol.textContent = formatPct(portfolio.volatility, 2);
  els.kpiDiv.textContent = `分散化比率 ${portfolio.diversificationRatio.toFixed(2)}x`;
  els.kpiVolPill.className = `pill ${portfolio.volatility <= 0.09 ? 'pill-pos' : portfolio.volatility <= 0.15 ? 'pill-warn' : 'pill-risk'}`;
  els.kpiVolPill.textContent =
    portfolio.volatility <= 0.09 ? '低波动防守' : portfolio.volatility <= 0.15 ? '中等均衡波动' : '高波动进取';

  els.kpiSharpe.textContent = portfolio.sharpeRatio.toFixed(2);
  els.kpiMaxSharpe.textContent = `前沿最优 ${frontier.maxSharpe.sharpeRatio.toFixed(2)}`;
  els.kpiSharpePill.className = `pill ${portfolio.sharpeRatio >= 0.6 ? 'pill-pos' : portfolio.sharpeRatio >= 0.35 ? 'pill-warn' : 'pill-risk'}`;
  els.kpiSharpePill.textContent =
    portfolio.sharpeRatio >= 0.6 ? '风险收益优秀' : portfolio.sharpeRatio >= 0.35 ? '性价比中等' : '效率偏低';

  const goalProb = simulation.terminal.goalSuccessProb;
  els.kpiGoalProb.textContent = formatPct(goalProb, 1);
  els.kpiDdSub.textContent = `P95 最大回撤 ${formatPct(simulation.risk.p95MaxDrawdown, 1)}`;
  els.kpiGoalPill.className = `pill ${goalProb >= 0.72 ? 'pill-pos' : goalProb >= 0.45 ? 'pill-warn' : 'pill-risk'}`;
  els.kpiGoalPill.textContent =
    goalProb >= 0.72 ? '目标达成把握高' : goalProb >= 0.45 ? '达成概率居中' : '建议调优或增投';

  // Monte Carlo Fan Chart + Stats
  els.mcSeedBadge.textContent = `${simulation.numSimulations.toLocaleString()} 条路径 · ${scenario.label}`;
  els.mcFanContainer.innerHTML = renderMonteCarloFanChart(simulation);

  els.statPrincipal.textContent = formatMoneyCompact(simulation.totalContributed);
  els.statP50.textContent = formatMoneyCompact(simulation.terminal.p50);
  els.statP5.textContent = `${formatMoneyCompact(simulation.terminal.p5)} / ${formatMoneyCompact(simulation.terminal.cvar95)}`;
  els.statVar.textContent = `${formatPct(simulation.risk.oneYearVaR95, 1)} / ${formatPct(simulation.terminal.lossProb, 1)}`;

  // Secondary Charts
  els.efContainer.innerHTML = renderEfficientFrontierChart(frontier, portfolio, assets);
  els.histContainer.innerHTML = renderTerminalHistogram(simulation);
  els.rcContainer.innerHTML = renderRiskContributionChart(portfolio.riskContributions);
  els.corrContainer.innerHTML = renderCorrelationHeatmap(assets, corrMatrix);

  // AI Insights & Markdown
  els.insightsList.innerHTML = diagnosis.insights
    .map((ins) => {
      const icon = ins.level === 'good' ? '✅' : ins.level === 'warn' ? '💡' : '⚠️';
      return `
        <div class="insight-item lvl-${ins.level}">
          <strong>${icon} ${escapeHtml(ins.title)}</strong>
          <span>${escapeHtml(ins.detail)}</span>
        </div>`;
    })
    .join('');
  els.reportPreview.textContent = diagnosis.markdownReport;
}

function applyOptimalWeights(weightsArr, label) {
  const rounded = weightsArr.map((w) => Math.round(w * 100));
  const diff = 100 - rounded.reduce((a, b) => a + b, 0);
  if (diff !== 0) {
    const maxIdx = rounded.indexOf(Math.max(...rounded));
    rounded[maxIdx] = Math.max(0, rounded[maxIdx] + diff);
  }
  state.rawWeights = rounded;
  state.activePresetId = null;
  renderPresets();
  renderAssetControls();
  recomputeAndRender();
  showToast(`已应用有效前沿「${label}」最优权重`);
}

function bindEvents() {
  els.btnNormalize.addEventListener('click', () => {
    applyOptimalWeights(normalizeWeights(state.rawWeights), '归一化 100%');
  });

  els.btnEqualWeight.addEventListener('click', () => {
    const n = state.baseAssets.length;
    applyOptimalWeights(Array(n).fill(1 / n), '等权配置');
  });

  els.btnOptSharpe.addEventListener('click', () => {
    const { assets, corrMatrix } = getEffectiveMarketData();
    const frontier = getOrComputeFrontier(assets, corrMatrix);
    applyOptimalWeights(frontier.maxSharpe.weights, '最大夏普比率');
  });

  els.btnOptMinVol.addEventListener('click', () => {
    const { assets, corrMatrix } = getEffectiveMarketData();
    const frontier = getOrComputeFrontier(assets, corrMatrix);
    applyOptimalWeights(frontier.minVol.weights, '最小波动率');
  });

  els.btnResample.addEventListener('click', () => {
    state.seed = (state.seed * 1664525 + 1013904223) >>> 0;
    recomputeAndRender();
    showToast(`已完成新一轮 ${state.numSimulations.toLocaleString()} 条蒙特卡洛路径随机抽样`);
  });

  const bindNum = (el, key, transform = (v) => v) => {
    el.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (!Number.isNaN(val)) {
        state[key] = transform(val);
        recomputeAndRender();
      }
    });
  };

  bindNum(els.simInitial, 'initialCapital', (v) => Math.max(0, v));
  bindNum(els.simMonthly, 'monthlyContribution', (v) => Math.max(0, v));
  bindNum(els.simYears, 'horizonYears', (v) => Math.max(1, Math.min(35, Math.round(v))));
  bindNum(els.simTarget, 'targetWealth', (v) => Math.max(1000, v));
  bindNum(els.simRf, 'riskFreeRate', (v) => Math.max(0, Math.min(0.2, v / 100)));

  els.simPaths.addEventListener('change', (e) => {
    state.numSimulations = Number(e.target.value) || 1000;
    recomputeAndRender();
  });

  els.csvUpload.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseReturnsCSV(text);
      state.isCustomCSV = true;
      state.baseAssets = parsed.assets;
      state.baseCorr = parsed.corrMatrix;
      state.rawWeights = normalizeWeights(Array(parsed.assets.length).fill(1)).map((w) => Math.round(w * 100));
      state.cachedFrontierKey = '';
      els.btnResetDefault.hidden = false;
      els.assetSourceSubtitle.textContent = `已从 ${file.name} 解析 ${parsed.assets.length} 类资产（${parsed.observations} 期样本，按年化 ${parsed.periodsPerYear} 期换算）`;
      renderPresets();
      renderAssetControls();
      recomputeAndRender();
      showToast(`CSV 导入成功：识别 ${parsed.assets.length} 类资产与实证相关性矩阵`);
    } catch (err) {
      showToast(`CSV 解析失败：${err.message}`);
    }
    e.target.value = '';
  });

  els.btnSampleCsv.addEventListener('click', () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_monthly_returns.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已下载示例月度收益率 CSV 文件');
  });

  els.btnResetDefault.addEventListener('click', () => {
    state.isCustomCSV = false;
    state.baseAssets = DEFAULT_ASSETS.map((a) => ({ ...a }));
    state.baseCorr = DEFAULT_CORR_MATRIX.map((r) => [...r]);
    state.activePresetId = STRATEGY_PRESETS[0].id;
    state.rawWeights = [...STRATEGY_PRESETS[0].weights];
    state.cachedFrontierKey = '';
    els.btnResetDefault.hidden = true;
    els.assetSourceSubtitle.textContent = '拖动滑块实时调节配置权重，系统自动按归一化比例计算组合风险';
    renderPresets();
    renderAssetControls();
    recomputeAndRender();
    showToast('已恢复内置 6 大类核心资产');
  });

  els.btnCopyReport.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(state.lastReport);
      showToast('已复制 Markdown 组合诊断报告');
    } catch {
      showToast('剪贴板受限，请点击「导出诊断报告」');
    }
  });

  els.btnDownloadReport.addEventListener('click', () => {
    const blob = new Blob([state.lastReport], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'QuantPulse_Portfolio_Report.md';
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出 Markdown 组合诊断报告');
  });

  els.btnTheme.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      els.btnTheme.textContent = '深色终端';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      els.btnTheme.textContent = '浅色研报';
    }
  });
}

bindEvents();
renderPresets();
renderStressButtons();
renderAssetControls();
recomputeAndRender();
