/**
 * Pure SVG visualizations for FinSight Workbench (zero external dependencies).
 */

export function renderRadarChart(dimensions) {
  const axes = [
    { key: 'profitability', label: '盈利能力' },
    { key: 'growth', label: '成长动能' },
    { key: 'cashQuality', label: '现金质量' },
    { key: 'solvency', label: '偿债安全' },
    { key: 'efficiency', label: '营运效率' }
  ];

  const cx = 150;
  const cy = 136;
  const maxR = 88;
  const levels = [25, 50, 75, 100];

  const pointAt = (index, value) => {
    const angle = (-Math.PI / 2) + (index * 2 * Math.PI) / axes.length;
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const gridPolygons = levels
    .map((lvl) => {
      const pts = axes
        .map((_, i) => pointAt(i, lvl).map((v) => v.toFixed(1)).join(','))
        .join(' ');
      return `<polygon points="${pts}" class="radar-grid" />`;
    })
    .join('');

  const axisLines = axes
    .map((_, i) => {
      const [x, y] = pointAt(i, 100);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-axis" />`;
    })
    .join('');

  const dataCoords = axes.map((a, i) => pointAt(i, dimensions[a.key] ?? 0));
  const dataPointsStr = dataCoords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  const dots = dataCoords
    .map(
      ([x, y], i) =>
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.2" class="radar-dot">
          <title>${axes[i].label}: ${dimensions[axes[i].key]} / 100</title>
        </circle>`
    )
    .join('');

  const labels = axes
    .map((a, i) => {
      const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / axes.length;
      const lx = cx + (maxR + 28) * Math.cos(angle);
      const ly = cy + (maxR + 22) * Math.sin(angle);
      const val = dimensions[a.key] ?? 0;
      return `
        <g class="radar-label-group">
          <text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="middle" class="radar-label">${a.label}</text>
          <text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="middle" class="radar-val">${val}</text>
        </g>`;
    })
    .join('');

  return `
    <svg viewBox="0 0 300 272" class="radar-svg" role="img" aria-label="五维财务健康度雷达图">
      ${gridPolygons}
      ${axisLines}
      <polygon points="${dataPointsStr}" class="radar-area" />
      ${dots}
      ${labels}
    </svg>
  `;
}

export function renderRingGauge(score, toneClass = 'accent') {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return `
    <svg viewBox="0 0 64 64" class="ring-gauge ring-${toneClass}" aria-hidden="true">
      <circle cx="32" cy="32" r="${radius}" class="ring-track" />
      <circle
        cx="32"
        cy="32"
        r="${radius}"
        class="ring-fill"
        stroke-dasharray="${circumference.toFixed(2)}"
        stroke-dashoffset="${offset.toFixed(2)}"
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="36" text-anchor="middle" class="ring-text">${clamped}</text>
    </svg>
  `;
}
