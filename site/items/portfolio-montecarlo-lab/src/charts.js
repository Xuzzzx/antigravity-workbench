/**
 * Pure SVG & HTML visualizations for QuantPulse Lab (zero external libraries).
 */

export function formatMoneyCompact(val) {
  const num = Number(val) || 0;
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1e8) return `${sign}¥${(abs / 1e8).toFixed(2)}亿`;
  if (abs >= 1e4) return `${sign}¥${(abs / 1e4).toFixed(1)}万`;
  return `${sign}¥${Math.round(abs).toLocaleString()}`;
}

export function formatPct(val, digits = 1) {
  return `${((Number(val) || 0) * 100).toFixed(digits)}%`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/**
 * 1. Monte Carlo Wealth Confidence Fan Chart (P5-P95, P25-P75, P50, Principal, Goal, Sample Paths)
 */
export function renderMonteCarloFanChart(simulation) {
  const { timeline, samplePaths, targetWealth, years } = simulation;
  const W = 680;
  const H = 304;
  const pad = { top: 20, right: 78, bottom: 34, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const maxP95 = Math.max(...timeline.map((d) => d.p95));
  const maxY = Math.max(maxP95, targetWealth * 1.06, timeline[timeline.length - 1].contributed * 1.15, 10000);
  const minY = 0;

  const xScale = (yr) => pad.left + (yr / Math.max(1, years)) * plotW;
  const yScale = (val) => pad.top + plotH - ((Math.max(minY, Math.min(maxY, val)) - minY) / (maxY - minY)) * plotH;

  // Horizontal grid lines
  const yTicks = 4;
  let gridHtml = '';
  for (let i = 0; i <= yTicks; i++) {
    const val = (maxY / yTicks) * i;
    const y = yScale(val);
    gridHtml += `
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" class="chart-grid" />
      <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="chart-tick">${formatMoneyCompact(val)}</text>
    `;
  }

  // X-axis year ticks
  const stepX = years <= 10 ? 1 : years <= 20 ? 2 : 5;
  let xTicksHtml = '';
  for (let yr = 0; yr <= years; yr += stepX) {
    const x = xScale(yr);
    xTicksHtml += `<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" class="chart-tick">第${yr}年</text>`;
  }
  if (years % stepX !== 0) {
    xTicksHtml += `<text x="${xScale(years).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="chart-tick">第${years}年</text>`;
  }

  const areaPath = (upperKey, lowerKey) => {
    const topPts = timeline.map((d) => `${xScale(d.year).toFixed(1)},${yScale(d[upperKey]).toFixed(1)}`);
    const botPts = [...timeline].reverse().map((d) => `${xScale(d.year).toFixed(1)},${yScale(d[lowerKey]).toFixed(1)}`);
    return `M ${topPts.join(' L ')} L ${botPts.join(' L ')} Z`;
  };

  const linePath = (key) =>
    'M ' + timeline.map((d) => `${xScale(d.year).toFixed(1)},${yScale(d[key]).toFixed(1)}`).join(' L ');

  // Faint sample paths
  const sampleHtml = samplePaths
    .slice(0, 18)
    .map((path) => {
      const d =
        'M ' +
        path
          .map((val, yr) => `${xScale(yr).toFixed(1)},${yScale(Math.min(val, maxY)).toFixed(1)}`)
          .join(' L ');
      return `<path d="${d}" class="mc-sample-path" />`;
    })
    .join('');

  // Target goal reference line (label placed on left inside edge to avoid right-edge P95/P50/P5 collisions)
  const showGoal = targetWealth > 0 && targetWealth <= maxY;
  const goalY = yScale(targetWealth);
  const goalLabelY = goalY < pad.top + 16 ? goalY + 13 : goalY - 5;
  const goalHtml = showGoal
    ? `
      <line x1="${pad.left}" y1="${goalY.toFixed(1)}" x2="${W - pad.right}" y2="${goalY.toFixed(1)}" class="mc-goal-line" />
      <text x="${pad.left + 6}" y="${goalLabelY.toFixed(1)}" class="mc-label-goal">目标 ${formatMoneyCompact(targetWealth)}</text>
    `
    : '';

  // Endpoint labels with guaranteed non-overlapping vertical spacing
  const last = timeline[timeline.length - 1];
  const endX = xScale(years) + 6;
  const minGap = 14;
  let yP95 = Math.max(15, yScale(last.p95) + 3);
  let yP50 = Math.max(yP95 + minGap, yScale(last.p50) + 4);
  let yP5 = Math.min(H - pad.bottom + 2, Math.max(yP50 + minGap, yScale(last.p5) + 4));
  if (yP5 - yP50 < minGap) yP50 = Math.max(yP95 + minGap, yP5 - minGap);

  // Interactive hover markers along every year checkpoint
  const hoverZones = timeline
    .map((d) => {
      const cx = xScale(d.year);
      const cy = yScale(d.p50);
      return `
        <g class="mc-hover-node" data-year="${d.year}">
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.2" class="mc-median-dot">
            <title>第 ${d.year} 年 | 累计本金 ${formatMoneyCompact(d.contributed)} | P5: ${formatMoneyCompact(d.p5)} | 中位 P50: ${formatMoneyCompact(d.p50)} | P95: ${formatMoneyCompact(d.p95)}</title>
          </circle>
        </g>`;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="蒙特卡洛财富预测置信区间扇形图">
      ${gridHtml}
      ${xTicksHtml}
      <path d="${areaPath('p95', 'p5')}" class="mc-band-outer" />
      <path d="${areaPath('p75', 'p25')}" class="mc-band-inner" />
      ${sampleHtml}
      <path d="${linePath('contributed')}" class="mc-principal-line" />
      ${goalHtml}
      <path d="${linePath('p50')}" class="mc-median-line" />
      ${hoverZones}
      <text x="${endX.toFixed(1)}" y="${Math.max(16, yP95 + 3).toFixed(1)}" class="mc-label-p95">P95 ${formatMoneyCompact(last.p95)}</text>
      <text x="${endX.toFixed(1)}" y="${(yP50 + 4).toFixed(1)}" class="mc-label-p50">P50 ${formatMoneyCompact(last.p50)}</text>
      <text x="${endX.toFixed(1)}" y="${Math.min(H - pad.bottom, yP5 + 4).toFixed(1)}" class="mc-label-p5">P5 ${formatMoneyCompact(last.p5)}</text>
    </svg>
  `;
}

/**
 * 2. Markowitz Efficient Frontier Scatter & Envelope Chart
 */
export function renderEfficientFrontierChart(frontier, currentPortfolio, assets) {
  const W = 460;
  const H = 278;
  const pad = { top: 20, right: 24, bottom: 38, left: 52 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const allPts = [
    ...frontier.cloud,
    currentPortfolio,
    ...assets.map((a) => ({ volatility: a.volatility, expectedReturn: a.expectedReturn }))
  ];

  const maxVol = Math.max(...allPts.map((p) => p.volatility), 0.1) * 1.12;
  const minVol = 0;
  const rawMaxRet = Math.max(...allPts.map((p) => p.expectedReturn), 0.08);
  const rawMinRet = Math.min(...allPts.map((p) => p.expectedReturn), 0);
  const maxRet = rawMaxRet + Math.max(0.015, (rawMaxRet - rawMinRet) * 0.14);
  const minRet = Math.min(0, rawMinRet - 0.01);

  const xScale = (v) => pad.left + ((v - minVol) / Math.max(1e-5, maxVol - minVol)) * plotW;
  const yScale = (r) => pad.top + plotH - ((r - minRet) / Math.max(1e-5, maxRet - minRet)) * plotH;

  // Grids
  let gridHtml = '';
  for (let i = 0; i <= 4; i++) {
    const r = minRet + ((maxRet - minRet) / 4) * i;
    const y = yScale(r);
    gridHtml += `
      <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}" class="chart-grid" />
      <text x="${pad.left - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="chart-tick">${(r * 100).toFixed(1)}%</text>
    `;
    const v = minVol + ((maxVol - minVol) / 4) * i;
    const x = xScale(v);
    gridHtml += `
      <line x1="${x.toFixed(1)}" y1="${pad.top}" x2="${x.toFixed(1)}" y2="${H - pad.bottom}" class="chart-grid" />
      <text x="${x.toFixed(1)}" y="${H - 20}" text-anchor="middle" class="chart-tick">${(v * 100).toFixed(0)}%</text>
    `;
  }

  // Scatter cloud colored by Sharpe ratio
  const sharpes = frontier.cloud.map((p) => p.sharpeRatio);
  const sMin = Math.min(...sharpes);
  const sMax = Math.max(...sharpes, sMin + 0.01);

  const cloudHtml = frontier.cloud
    .map((p) => {
      const t = Math.max(0, Math.min(1, (p.sharpeRatio - sMin) / (sMax - sMin)));
      const hue = Math.round(215 - t * 65); // cool slate-blue -> emerald/teal for higher Sharpe
      const opacity = (0.28 + t * 0.42).toFixed(2);
      return `<circle cx="${xScale(p.volatility).toFixed(1)}" cy="${yScale(p.expectedReturn).toFixed(1)}" r="2.7" fill="hsl(${hue}, 72%, 52%)" fill-opacity="${opacity}" />`;
    })
    .join('');

  // Frontier envelope path
  const efPath =
    frontier.frontierCurve.length >= 2
      ? 'M ' +
        frontier.frontierCurve
          .map((p) => `${xScale(p.volatility).toFixed(1)},${yScale(p.expectedReturn).toFixed(1)}`)
          .join(' L ')
      : '';

  // Single asset reference markers
  const assetDots = assets
    .map((a) => {
      const cx = xScale(a.volatility);
      const cy = yScale(a.expectedReturn);
      return `
        <g>
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.6" fill="${a.color}" stroke="var(--surface)" stroke-width="1.2">
            <title>${escapeHtml(a.name)}: 收益 ${(a.expectedReturn * 100).toFixed(1)}% / 波动 ${(a.volatility * 100).toFixed(1)}%</title>
          </circle>
          <text x="${(cx + 5).toFixed(1)}" y="${(cy - 5).toFixed(1)}" class="ef-asset-label">${escapeHtml(a.shortName)}</text>
        </g>`;
    })
    .join('');

  // Min Vol, Max Sharpe, Current Portfolio special points
  const mv = frontier.minVol;
  const ms = frontier.maxSharpe;
  const curX = xScale(currentPortfolio.volatility);
  const curY = yScale(currentPortfolio.expectedReturn);

  return `
    <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="马科维茨有效前沿风险收益散点图">
      ${gridHtml}
      <text x="${pad.left + plotW / 2}" y="${H - 4}" text-anchor="middle" class="chart-axis-title">年化波动率 (风险 σ)</text>
      ${cloudHtml}
      ${efPath ? `<path d="${efPath}" class="ef-curve" />` : ''}
      ${assetDots}

      <g>
        <circle cx="${xScale(mv.volatility).toFixed(1)}" cy="${yScale(mv.expectedReturn).toFixed(1)}" r="5.5" class="ef-minvol-dot">
          <title>最小波动点: 收益 ${(mv.expectedReturn * 100).toFixed(2)}% | 波动 ${(mv.volatility * 100).toFixed(2)}% | Sharpe ${mv.sharpeRatio.toFixed(2)}</title>
        </circle>
      </g>

      <g>
        <circle cx="${xScale(ms.volatility).toFixed(1)}" cy="${yScale(ms.expectedReturn).toFixed(1)}" r="6.5" class="ef-maxsharpe-dot">
          <title>最大夏普切点: 收益 ${(ms.expectedReturn * 100).toFixed(2)}% | 波动 ${(ms.volatility * 100).toFixed(2)}% | Sharpe ${ms.sharpeRatio.toFixed(2)}</title>
        </circle>
      </g>

      <g>
        <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="10" class="ef-current-halo" />
        <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="5.5" class="ef-current-dot">
          <title>当前组合: 收益 ${(currentPortfolio.expectedReturn * 100).toFixed(2)}% | 波动 ${(currentPortfolio.volatility * 100).toFixed(2)}% | Sharpe ${currentPortfolio.sharpeRatio.toFixed(2)}</title>
        </circle>
      </g>
    </svg>
  `;
}

/**
 * 3. Terminal Wealth Distribution Histogram with VaR95, P50, Principal & Goal Markers
 */
export function renderTerminalHistogram(simulation) {
  const { histogram, terminal, totalContributed, targetWealth } = simulation;
  const W = 460;
  const H = 232;
  const pad = { top: 44, right: 20, bottom: 34, left: 36 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { bins, min, max } = histogram;
  const maxCount = Math.max(...bins.map((b) => b.count), 1);
  const barW = plotW / bins.length;

  const xScale = (val) =>
    pad.left + (Math.max(0, Math.min(1, (val - min) / Math.max(1, max - min))) * plotW);

  const barsHtml = bins
    .map((b, i) => {
      const h = (b.count / maxCount) * plotH;
      const x = pad.left + i * barW + 1.5;
      const y = pad.top + plotH - h;
      const mid = (b.x0 + b.x1) / 2;
      const isTail = mid <= terminal.p5;
      const cls = isTail ? 'hist-bar-risk' : 'hist-bar-main';
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(2, barW - 3).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" rx="3" class="${cls}">
          <title>${formatMoneyCompact(b.x0)} ~ ${formatMoneyCompact(b.x1)}：${b.count} 条路径 (${((b.count / simulation.numSimulations) * 100).toFixed(1)}%)</title>
        </rect>`;
    })
    .join('');

  // Stagger marker labels across rows whenever horizontal spacing is tight
  const rawMarkers = [
    { val: totalContributed, label: '本金', cls: 'hist-line-principal' },
    { val: terminal.p50, label: '中位数', cls: 'hist-line-median' },
    { val: targetWealth, label: '目标', cls: 'hist-line-goal' }
  ]
    .filter((m) => m.val >= min && m.val <= max)
    .map((m) => ({ ...m, x: xScale(m.val) }))
    .sort((a, b) => a.x - b.x);

  const rowLastX = [-999, -999, -999];
  const rowYs = [12, 26, 40];
  const markersHtml = rawMarkers
    .map((m) => {
      let row = 0;
      while (row < rowLastX.length - 1 && m.x - rowLastX[row] < 46) {
        row++;
      }
      rowLastX[row] = m.x;
      const labelX = Math.max(pad.left + 16, Math.min(W - pad.right - 16, m.x));
      return `
        <line x1="${m.x.toFixed(1)}" y1="${pad.top - 2}" x2="${m.x.toFixed(1)}" y2="${pad.top + plotH}" class="${m.cls}" />
        <text x="${labelX.toFixed(1)}" y="${rowYs[row]}" text-anchor="middle" class="hist-marker-label">${m.label}</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="svg-chart" role="img" aria-label="期末财富分布直方图">
      <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${W - pad.right}" y2="${pad.top + plotH}" class="chart-grid" />
      ${barsHtml}
      ${markersHtml}
      <text x="${pad.left}" y="${H - 10}" text-anchor="start" class="chart-tick">${formatMoneyCompact(min)}</text>
      <text x="${pad.left + plotW / 2}" y="${H - 10}" text-anchor="middle" class="chart-tick">${formatMoneyCompact((min + max) / 2)}</text>
      <text x="${W - pad.right}" y="${H - 10}" text-anchor="end" class="chart-tick">${formatMoneyCompact(max)}+</text>
    </svg>
  `;
}

/**
 * 4. Weight vs Risk Contribution Comparison Bars (HTML)
 */
export function renderRiskContributionChart(riskContributions) {
  return riskContributions
    .map((r) => {
      const wPct = Math.max(0, r.weight * 100);
      const rcPct = Math.max(0, r.pctRisk * 100);
      const isDominant = rcPct - wPct >= 15;
      return `
        <div class="rc-row">
          <div class="rc-head">
            <span class="rc-name"><i class="dot-inline" style="background:${r.color}"></i>${escapeHtml(r.shortName)}</span>
            <span class="rc-nums">权重 <b>${wPct.toFixed(1)}%</b> ｜ 风险贡献 <b class="${isDominant ? 'text-risk' : ''}">${rcPct.toFixed(1)}%</b></span>
          </div>
          <div class="rc-bars">
            <div class="rc-track" title="资金权重 ${wPct.toFixed(1)}%">
              <div class="rc-fill-weight" style="width:${Math.min(100, wPct).toFixed(1)}%;background:${r.color}"></div>
            </div>
            <div class="rc-track" title="风险贡献占比 ${rcPct.toFixed(1)}%">
              <div class="rc-fill-risk" style="width:${Math.min(100, rcPct).toFixed(1)}%"></div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

/**
 * 5. Correlation Matrix Heatmap (HTML Table)
 */
export function renderCorrelationHeatmap(assets, corrMatrix) {
  const cellBg = (val, isDiag) => {
    if (isDiag) return 'var(--surface-subtle)';
    if (val >= 0) {
      const alpha = (0.08 + val * 0.45).toFixed(2);
      return `rgba(37, 99, 235, ${alpha})`;
    }
    const alpha = (0.12 + Math.abs(val) * 0.55).toFixed(2);
    return `rgba(5, 150, 105, ${alpha})`;
  };

  const headers = assets.map((a) => `<th title="${escapeHtml(a.name)}">${escapeHtml(a.shortName)}</th>`).join('');
  const rows = assets
    .map((rowAsset, i) => {
      const cells = assets
        .map((_, j) => {
          const val = corrMatrix[i]?.[j] ?? 0;
          const isDiag = i === j;
          return `<td style="background:${cellBg(val, isDiag)}" class="${isDiag ? 'corr-diag' : ''}">${val.toFixed(2)}</td>`;
        })
        .join('');
      return `<tr><th scope="row">${escapeHtml(rowAsset.shortName)}</th>${cells}</tr>`;
    })
    .join('');

  return `
    <div class="corr-scroll">
      <table class="corr-table">
        <thead><tr><th>资产</th>${headers}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}
