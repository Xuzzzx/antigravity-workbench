import { PRESET_CASES } from './presets.js';
import { extractMetricsFromText, runFullDiagnosis } from './analyzer.js';
import { renderRadarChart, renderRingGauge } from './charts.js';

const state = {
  activePresetId: PRESET_CASES[0].id,
  company: '',
  period: '',
  industry: '',
  text: '',
  metrics: {},
  highlightFilter: 'all',
  lastResult: null
};

const els = {
  presetContainer: document.getElementById('preset-container'),
  company: document.getElementById('input-company'),
  period: document.getElementById('input-period'),
  industry: document.getElementById('input-industry'),
  text: document.getElementById('input-text'),
  textStats: document.getElementById('text-stats'),
  metricInputs: [...document.querySelectorAll('[data-metric]')],
  btnExtract: document.getElementById('btn-extract'),
  btnClearText: document.getElementById('btn-clear-text'),
  fileUpload: document.getElementById('file-upload'),
  btnCopyBrief: document.getElementById('btn-copy-brief'),
  btnDownloadBrief: document.getElementById('btn-download-brief'),
  btnTheme: document.getElementById('btn-theme'),
  filterTabs: [...document.querySelectorAll('.filter-tab')],

  kpiComposite: document.getElementById('kpi-composite'),
  kpiCompositeSub: document.getElementById('kpi-composite-sub'),
  kpiCompositeRing: document.getElementById('kpi-composite-ring'),
  kpiRating: document.getElementById('kpi-rating'),
  kpiRatingSub: document.getElementById('kpi-rating-sub'),
  kpiRatingPill: document.getElementById('kpi-rating-pill'),
  kpiTone: document.getElementById('kpi-tone'),
  kpiToneSub: document.getElementById('kpi-tone-sub'),
  kpiTonePill: document.getElementById('kpi-tone-pill'),
  kpiGap: document.getElementById('kpi-gap'),
  kpiDivPill: document.getElementById('kpi-div-pill'),

  radarContainer: document.getElementById('radar-container'),
  dupontRoeBadge: document.getElementById('dupont-roe-badge'),
  dpNm: document.getElementById('dp-nm'),
  dpAt: document.getElementById('dp-at'),
  dpEm: document.getElementById('dp-em'),
  ratioOcfNi: document.getElementById('ratio-ocf-ni'),
  ratioDebt: document.getElementById('ratio-debt'),
  ratioCr: document.getElementById('ratio-cr'),

  toneNetIndex: document.getElementById('tone-net-index'),
  toneBar: document.getElementById('tone-bar'),
  toneLegend: document.getElementById('tone-legend'),
  keywordClouds: document.getElementById('keyword-clouds'),

  highlightedReader: document.getElementById('highlighted-reader'),
  inspectorBar: document.getElementById('inspector-bar'),
  divergenceBanner: document.getElementById('divergence-banner'),
  alertsList: document.getElementById('alerts-list'),
  questionsList: document.getElementById('questions-list'),
  briefPreview: document.getElementById('brief-preview'),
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
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function scoreToneClass(score) {
  if (score >= 70) return 'pos';
  if (score >= 48) return 'warn';
  return 'risk';
}

function renderPresets() {
  els.presetContainer.innerHTML = PRESET_CASES.map(
    (p) => `
      <button
        type="button"
        class="preset-chip ${p.id === state.activePresetId ? 'active' : ''}"
        data-preset="${p.id}"
      >${escapeHtml(p.badge)}</button>`
  ).join('');

  els.presetContainer.querySelectorAll('.preset-chip').forEach((btn) => {
    btn.addEventListener('click', () => loadPreset(btn.dataset.preset));
  });
}

function loadPreset(presetId) {
  const preset = PRESET_CASES.find((p) => p.id === presetId);
  if (!preset) return;
  state.activePresetId = preset.id;
  state.company = preset.company;
  state.period = preset.period;
  state.industry = preset.industry;
  state.text = preset.text;
  state.metrics = { ...preset.metrics };

  syncInputsFromState();
  renderPresets();
  recomputeAndRender();
}

function syncInputsFromState() {
  els.company.value = state.company;
  els.period.value = state.period;
  els.industry.value = state.industry;
  els.text.value = state.text;

  for (const input of els.metricInputs) {
    const key = input.dataset.metric;
    const val = state.metrics[key];
    input.value = val !== undefined && val !== null ? val : '';
  }
}

function renderHighlightedText(source, spans) {
  if (!source.trim()) {
    els.highlightedReader.innerHTML = '<span style="color:var(--text-muted)">请在左侧粘贴财报文本或选择预设案例...</span>';
    return;
  }

  let html = '';
  let cursor = 0;

  spans.forEach((span, idx) => {
    if (span.start > cursor) {
      html += escapeHtml(source.slice(cursor, span.start));
    }
    const isMuted = state.highlightFilter !== 'all' && span.category !== state.highlightFilter;
    const cls = `hl hl-${span.category}${isMuted ? ' hl-muted' : ''}`;
    html += `<mark class="${cls}" data-span-idx="${idx}" tabindex="0">${escapeHtml(span.matchedText)}</mark>`;
    cursor = span.end;
  });

  if (cursor < source.length) {
    html += escapeHtml(source.slice(cursor));
  }

  els.highlightedReader.innerHTML = html;

  const categoryZh = {
    positive: '积极动能 (Positive)',
    uncertainty: '对冲 / 不确定性 (Hedging)',
    risk: '风险 / 负面信号 (Risk)'
  };
  const pillMap = { positive: 'pill-pos', uncertainty: 'pill-warn', risk: 'pill-risk' };

  const inspect = (idx) => {
    const s = spans[idx];
    if (!s) return;
    els.inspectorBar.innerHTML = `
      <div>
        <span class="pill ${pillMap[s.category]}">${categoryZh[s.category]}</span>
        <strong style="margin-left:8px;">“${escapeHtml(s.matchedText)}”</strong>
        <span style="margin-left:8px;color:var(--text-secondary);">${escapeHtml(s.reason)}</span>
      </div>
      <span class="unit-tag">信号权重 ${s.weight.toFixed(1)}${s.redFlag ? ` · 🚨 触发红旗：${escapeHtml(s.redFlag)}` : ''}</span>
    `;
  };

  els.highlightedReader.querySelectorAll('.hl').forEach((el) => {
    const idx = Number(el.dataset.spanIdx);
    el.addEventListener('mouseenter', () => inspect(idx));
    el.addEventListener('click', () => inspect(idx));
    el.addEventListener('focus', () => inspect(idx));
  });
}

function recomputeAndRender() {
  const result = runFullDiagnosis({
    company: state.company || '未命名标的',
    period: state.period || '最新报告期',
    industry: state.industry || '综合行业',
    text: state.text,
    metrics: state.metrics
  });
  state.lastResult = result;

  const { nlp, fin, divergence, compositeScore } = result;
  els.textStats.textContent = `${nlp.charCount} 字 · ${nlp.sentenceCount} 句 · 命中 ${nlp.spans.length} 个金融词条`;

  // KPI Cards
  const compTone = scoreToneClass(compositeScore);
  els.kpiComposite.textContent = compositeScore;
  els.kpiCompositeSub.textContent = `基本面 72% + 语调 28%`;
  els.kpiCompositeRing.innerHTML = renderRingGauge(compositeScore, compTone);

  const finTone = scoreToneClass(fin.financialScore);
  els.kpiRating.textContent = fin.rating;
  els.kpiRatingSub.textContent = `基本面得分 ${fin.financialScore} / 100`;
  els.kpiRatingPill.className = `pill pill-${finTone}`;
  els.kpiRatingPill.textContent = fin.ratingLabel;

  const nlpTone = scoreToneClass(nlp.toneScore);
  els.kpiTone.textContent = nlp.toneScore;
  els.kpiToneSub.textContent = `对冲词占比 ${nlp.hedgingRatio}%`;
  els.kpiTonePill.className = `pill pill-${nlpTone}`;
  els.kpiTonePill.textContent = nlp.toneLabel;

  els.kpiGap.textContent = `${divergence.gap >= 0 ? '+' : ''}${divergence.gap}`;
  const divPillClass =
    divergence.level === 'warning'
      ? 'pill-risk'
      : divergence.level === 'info'
        ? 'pill-info'
        : 'pill-pos';
  els.kpiDivPill.className = `pill ${divPillClass}`;
  els.kpiDivPill.textContent = divergence.badge;

  // Radar Chart
  els.radarContainer.innerHTML = renderRadarChart(fin.dimensions);

  // DuPont & Key Ratios
  els.dupontRoeBadge.textContent = `ROE ${fin.ratios.roe !== null ? fin.ratios.roe + '%' : 'N/A'}`;
  els.dupontRoeBadge.className = `pill ${fin.ratios.roe !== null && fin.ratios.roe >= 15 ? 'pill-pos' : fin.ratios.roe !== null && fin.ratios.roe < 5 ? 'pill-risk' : 'pill-info'}`;

  els.dpNm.textContent = `${fin.ratios.netMargin}%`;
  els.dpAt.textContent = `${fin.ratios.assetTurnover}x`;
  els.dpEm.textContent = fin.ratios.equityMultiplier !== null ? `${fin.ratios.equityMultiplier}x` : 'N/A';

  els.ratioOcfNi.textContent =
    fin.ratios.ocfToNetIncome !== null
      ? `${fin.ratios.ocfToNetIncome}x`
      : fin.metrics.operatingCashFlow > 0
        ? '亏但现金正'
        : '双负预警';
  els.ratioDebt.textContent = `${fin.ratios.debtRatio}%`;
  els.ratioCr.textContent = fin.ratios.currentRatio !== null ? `${fin.ratios.currentRatio}x` : 'N/A';

  // Sentiment Composition Bar
  const totalW = nlp.weighted.positive + nlp.weighted.uncertainty + nlp.weighted.risk;
  const pPct = totalW > 0 ? (nlp.weighted.positive / totalW) * 100 : 33.3;
  const uPct = totalW > 0 ? (nlp.weighted.uncertainty / totalW) * 100 : 33.3;
  const rPct = totalW > 0 ? (nlp.weighted.risk / totalW) * 100 : 33.4;

  els.toneNetIndex.textContent = `Net Tone: ${nlp.netToneIndex >= 0 ? '+' : ''}${nlp.netToneIndex.toFixed(2)}`;
  els.toneBar.innerHTML = `
    <div class="tone-seg-pos" style="width:${pPct.toFixed(1)}%" title="积极动能 ${pPct.toFixed(0)}%"></div>
    <div class="tone-seg-unc" style="width:${uPct.toFixed(1)}%" title="对冲/不确定 ${uPct.toFixed(0)}%"></div>
    <div class="tone-seg-risk" style="width:${rPct.toFixed(1)}%" title="风险信号 ${rPct.toFixed(0)}%"></div>
  `;
  els.toneLegend.innerHTML = `
    <span><i class="dot-inline" style="background:var(--pos)"></i>积极 ${nlp.counts.positive} 词 (${pPct.toFixed(0)}%)</span>
    <span><i class="dot-inline" style="background:var(--warn)"></i>对冲 ${nlp.counts.uncertainty} 词 (${uPct.toFixed(0)}%)</span>
    <span><i class="dot-inline" style="background:var(--risk)"></i>风险 ${nlp.counts.risk} 词 (${rPct.toFixed(0)}%)</span>
  `;

  const kwChips = [
    ...nlp.topKeywords.positive.slice(0, 3).map((k) => `<span class="kw-chip pill-pos">+ ${escapeHtml(k.term)} (${k.count})</span>`),
    ...nlp.topKeywords.uncertainty.slice(0, 3).map((k) => `<span class="kw-chip pill-warn">~ ${escapeHtml(k.term)} (${k.count})</span>`),
    ...nlp.topKeywords.risk.slice(0, 3).map((k) => `<span class="kw-chip pill-risk">! ${escapeHtml(k.term)} (${k.count})</span>`)
  ];
  els.keywordClouds.innerHTML = kwChips.length
    ? kwChips.join('')
    : '<span class="unit-tag">暂未命中金融词典关键词</span>';

  // Explainable Text Highlighter
  renderHighlightedText(state.text, nlp.spans);

  // Divergence Banner
  els.divergenceBanner.className = `divergence-banner level-${divergence.level}`;
  els.divergenceBanner.innerHTML = `
    <h4>${escapeHtml(divergence.badge)}（语调 ${nlp.toneScore} vs 基本面 ${fin.financialScore}）</h4>
    <p>${escapeHtml(divergence.summary)}</p>
  `;

  // Alerts + Red Flags
  const redFlagHtml = nlp.redFlags
    .map(
      (f) => `
      <div class="alert-item sev-high">
        <strong>🚨 [文本红旗] ${escapeHtml(f.label)} · 命中“${escapeHtml(f.term)}”</strong>
        <span>${escapeHtml(f.reason)}</span>
      </div>`
    )
    .join('');

  const finAlertsHtml = fin.alerts
    .map(
      (a) => `
      <div class="alert-item sev-${a.severity}">
        <strong>${a.severity === 'high' ? '⚠️' : a.severity === 'medium' ? '📌' : '✅'} [财务诊断] ${escapeHtml(a.title)}</strong>
        <span>${escapeHtml(a.detail)}</span>
      </div>`
    )
    .join('');

  els.alertsList.innerHTML = redFlagHtml + finAlertsHtml;

  // Analyst Questions & Markdown Preview
  els.questionsList.innerHTML = divergence.analystQuestions
    .map((q) => `<li>${escapeHtml(q)}</li>`)
    .join('');
  els.briefPreview.textContent = result.markdownBrief;
}

function bindEvents() {
  els.company.addEventListener('input', (e) => {
    state.company = e.target.value;
    recomputeAndRender();
  });
  els.period.addEventListener('input', (e) => {
    state.period = e.target.value;
    recomputeAndRender();
  });
  els.industry.addEventListener('input', (e) => {
    state.industry = e.target.value;
    recomputeAndRender();
  });
  els.text.addEventListener('input', (e) => {
    state.text = e.target.value;
    state.activePresetId = null;
    renderPresets();
    recomputeAndRender();
  });

  for (const input of els.metricInputs) {
    input.addEventListener('input', (e) => {
      const key = e.target.dataset.metric;
      state.metrics[key] = e.target.value === '' ? 0 : Number(e.target.value);
      recomputeAndRender();
    });
  }

  els.btnExtract.addEventListener('click', () => {
    const found = extractMetricsFromText(state.text);
    const keys = Object.keys(found);
    if (keys.length === 0) {
      showToast('未在文本中识别到标准格式的财务数字，可手动微调下方表单');
      return;
    }
    state.metrics = { ...state.metrics, ...found };
    syncInputsFromState();
    recomputeAndRender();
    showToast(`已从文本自动提取并更新 ${keys.length} 项核心财务指标`);
  });

  els.btnClearText.addEventListener('click', () => {
    state.text = '';
    els.text.value = '';
    recomputeAndRender();
  });

  els.fileUpload.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    state.text = content;
    state.company = file.name.replace(/\.[^.]+$/, '');
    const extracted = extractMetricsFromText(content);
    state.metrics = { ...state.metrics, ...extracted };
    state.activePresetId = null;
    syncInputsFromState();
    renderPresets();
    recomputeAndRender();
    showToast(`已导入 ${file.name}，并自动识别 ${Object.keys(extracted).length} 项指标`);
    e.target.value = '';
  });

  els.filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.highlightFilter = tab.dataset.filter;
      els.filterTabs.forEach((t) => t.classList.toggle('active', t === tab));
      if (state.lastResult) {
        renderHighlightedText(state.text, state.lastResult.nlp.spans);
      }
    });
  });

  els.btnCopyBrief.addEventListener('click', async () => {
    if (!state.lastResult) return;
    try {
      await navigator.clipboard.writeText(state.lastResult.markdownBrief);
      showToast('已复制 Markdown 诊断简报到剪贴板');
    } catch {
      showToast('复制受浏览器权限限制，可直接点击「导出研究简报」');
    }
  });

  els.btnDownloadBrief.addEventListener('click', () => {
    if (!state.lastResult) return;
    const blob = new Blob([state.lastResult.markdownBrief], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (state.company || 'FinSight_Report').replace(/[^\w\u4e00-\u9fa5-]+/g, '_');
    a.download = `${safeName}_诊断简报.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出 Markdown 研究简报');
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
loadPreset(PRESET_CASES[0].id);
