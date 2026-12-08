export const DEFAULT_ASSETS = [
  {
    id: 'us_eq',
    name: '美股宽基 (S&P 500)',
    shortName: '美股宽基',
    color: '#2563eb',
    expectedReturn: 0.095,
    volatility: 0.165
  },
  {
    id: 'tech',
    name: '科技成长 (Nasdaq)',
    shortName: '科技成长',
    color: '#7c3aed',
    expectedReturn: 0.128,
    volatility: 0.235
  },
  {
    id: 'cn_eq',
    name: 'A股核心 (沪深300)',
    shortName: 'A股核心',
    color: '#e11d48',
    expectedReturn: 0.082,
    volatility: 0.21
  },
  {
    id: 'bonds',
    name: '国债与高等级债',
    shortName: '国债固收',
    color: '#059669',
    expectedReturn: 0.036,
    volatility: 0.052
  },
  {
    id: 'gold',
    name: '黄金避险资产',
    shortName: '黄金避险',
    color: '#d97706',
    expectedReturn: 0.058,
    volatility: 0.142
  },
  {
    id: 'cash',
    name: '货币基金 / 现金',
    shortName: '现金货基',
    color: '#64748b',
    expectedReturn: 0.022,
    volatility: 0.008
  }
];

// Symmetric positive-definite correlation matrix matching DEFAULT_ASSETS order
export const DEFAULT_CORR_MATRIX = [
  // us_eq, tech,  cn_eq, bonds, gold,  cash
  [1.0,    0.86,  0.34, -0.18,  0.06,  0.02],
  [0.86,   1.0,   0.31, -0.22,  0.04,  0.01],
  [0.34,   0.31,  1.0,  -0.08,  0.09,  0.02],
  [-0.18, -0.22, -0.08,  1.0,   0.22,  0.15],
  [0.06,   0.04,  0.09,  0.22,  1.0,   0.05],
  [0.02,   0.01,  0.02,  0.15,  0.05,  1.0]
];

export const STRATEGY_PRESETS = [
  {
    id: 'classic-60-40',
    label: '经典股债 60/40',
    description: '机构标准平衡基准：核心权益提供成长，国债对冲下行波动',
    weights: [35, 15, 10, 30, 5, 5]
  },
  {
    id: 'all-weather',
    label: '全天候风险平价',
    description: '桥水全天候思路：提高债券与黄金权重，均衡各类宏观风险敞口',
    weights: [18, 7, 10, 42, 18, 5]
  },
  {
    id: 'aggressive-growth',
    label: '积极科技成长',
    description: '高风险高弹性配置，适合长周期定投且能承受 30%+ 回撤的投资者',
    weights: [35, 40, 15, 5, 5, 0]
  },
  {
    id: 'defensive-income',
    label: '稳健防守收息',
    description: '严控最大回撤与短期波动，优先保障本金安全与稳健票息',
    weights: [12, 3, 5, 52, 10, 18]
  }
];

export const STRESS_SCENARIOS = {
  baseline: {
    id: 'baseline',
    label: '基准常态市场',
    description: '采用历史长期均衡收益率、波动率与相关性假设',
    returnShift: 0,
    volMultiplier: 1.0,
    corrShift: 0
  },
  rate_shock: {
    id: 'rate_shock',
    label: '紧缩加息（股债双杀）',
    description: '利率急升导致股债相关性转正、资产整体波动放大 30%',
    returnShift: -0.028,
    volMultiplier: 1.32,
    corrShift: 0.25
  },
  stagflation: {
    id: 'stagflation',
    label: '滞胀高波动冲击',
    description: '经济放缓伴随通胀粘性，波动率上行 45%，权益预期收益承压',
    returnShift: -0.035,
    volMultiplier: 1.45,
    corrShift: 0.15
  },
  bull_cycle: {
    id: 'bull_cycle',
    label: 'AI 生产率顺风牛市',
    description: '盈利扩张周期，风险资产年化收益抬升 +2.2%，波动小幅收敛',
    returnShift: 0.022,
    volMultiplier: 0.9,
    corrShift: -0.05
  }
};

export const SAMPLE_CSV_CONTENT = [
  'Date,US_Tech,SP500,China_CSI300,Gov_Bonds,Gold',
  '2025-01,0.032,0.021,-0.015,0.004,0.018',
  '2025-02,-0.041,-0.018,0.028,0.007,0.024',
  '2025-03,0.054,0.031,0.012,-0.003,-0.009',
  '2025-04,-0.062,-0.034,-0.025,0.011,0.035',
  '2025-05,0.048,0.027,0.019,0.002,-0.005',
  '2025-06,0.029,0.015,-0.011,0.005,0.012',
  '2025-07,-0.019,-0.008,0.034,0.006,0.019',
  '2025-08,0.038,0.022,-0.009,-0.002,-0.014',
  '2025-09,-0.051,-0.029,-0.032,0.009,0.028',
  '2025-10,0.061,0.035,0.041,0.001,0.006',
  '2025-11,0.025,0.014,0.008,0.004,0.011',
  '2025-12,0.044,0.026,0.017,0.003,0.008'
].join('\n');
