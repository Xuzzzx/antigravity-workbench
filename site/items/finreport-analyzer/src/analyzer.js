const LEXICON = [
  // Positive terms (ZH)
  { term: '高质量增长', category: 'positive', weight: 2.0, reason: '管理层强调可持续的盈利性扩张' },
  { term: '爆发式增长', category: 'positive', weight: 1.8, reason: '强乐观增长预期（需结合现金流交叉验证）' },
  { term: '高速增长', category: 'positive', weight: 1.7, reason: '营收或订单呈现高成长斜率' },
  { term: '表现强劲', category: 'positive', weight: 1.8, reason: '核心业绩超出一般景气水平' },
  { term: '创历史新高', category: 'positive', weight: 1.8, reason: '订单或业绩突破历史峰值' },
  { term: '充满信心', category: 'positive', weight: 1.6, reason: '高管释放强烈正面预期信号' },
  { term: '坚定信心', category: 'positive', weight: 1.6, reason: '管理层对战略与全年指引态度笃定' },
  { term: '行业领先', category: 'positive', weight: 1.5, reason: '具备竞争壁垒或头部份额优势' },
  { term: '持续扩张', category: 'positive', weight: 1.4, reason: '业务规模与市场需求维持正向扩张' },
  { term: '护城河', category: 'positive', weight: 1.5, reason: '强调长期竞争优势与客户粘性' },
  { term: '现金创造能力优异', category: 'positive', weight: 1.8, reason: '盈利向现金流转化质量高' },
  { term: '高毛利', category: 'positive', weight: 1.4, reason: '产品结构向高附加值倾斜' },
  { term: '盈亏平衡', category: 'positive', weight: 1.0, reason: '修复路径目标信号' },
  { term: '提升', category: 'positive', weight: 1.1, reason: '经营效率或利润率边际改善' },
  { term: '强劲', category: 'positive', weight: 1.4, reason: '正面动能描述' },
  { term: '优异', category: 'positive', weight: 1.4, reason: '财务或经营表现突出' },
  { term: '增长', category: 'positive', weight: 1.0, reason: '正向扩张动词' },
  { term: '突破', category: 'positive', weight: 1.2, reason: '新市场或技术节点进展' },
  { term: '领先', category: 'positive', weight: 1.1, reason: '相对同业的竞争优势' },
  { term: '机遇', category: 'positive', weight: 1.0, reason: '行业需求或政策顺风' },
  { term: '巩固', category: 'positive', weight: 1.0, reason: '存量壁垒稳固' },
  { term: '跃升', category: 'positive', weight: 1.3, reason: '份额或盈利台阶式抬升预期' },

  // Positive terms (EN)
  { term: 'operating leverage', category: 'positive', weight: 1.7, reason: 'Fixed-cost scaling improves margins' },
  { term: 'strong', category: 'positive', weight: 1.3, reason: 'Positive operational momentum' },
  { term: 'resilient', category: 'positive', weight: 1.5, reason: 'Demand holds up under macro pressure' },
  { term: 'expanded', category: 'positive', weight: 1.4, reason: 'Margin or market footprint expansion' },
  { term: 'disciplined', category: 'positive', weight: 1.3, reason: 'Controlled capital & opex execution' },
  { term: 'optimistic', category: 'positive', weight: 1.5, reason: 'Forward-looking management confidence' },
  { term: 'grew', category: 'positive', weight: 1.2, reason: 'Top-line or volume growth' },
  { term: 'adoption', category: 'positive', weight: 1.2, reason: 'Customer product uptake' },
  { term: 'outperform', category: 'positive', weight: 1.6, reason: 'Relative performance strength' },
  { term: 'robust', category: 'positive', weight: 1.4, reason: 'Healthy underlying demand' },
  { term: 'momentum', category: 'positive', weight: 1.3, reason: 'Sustained commercial traction' },

  // Uncertainty / Hedging terms (ZH)
  { term: '不确定性', category: 'uncertainty', weight: 1.6, reason: '前瞻指引可见度下降的对冲表述' },
  { term: '不及预期', category: 'uncertainty', weight: 1.5, reason: '实际经营节奏落后于此前展望' },
  { term: '汇率波动', category: 'uncertainty', weight: 1.3, reason: '外币敞口可能扰动汇兑损益' },
  { term: '剧烈波动', category: 'uncertainty', weight: 1.6, reason: '成本或需求端方差显著放大' },
  { term: '波动', category: 'uncertainty', weight: 1.1, reason: '周期性或市场扰动表述' },
  { term: '不排除', category: 'uncertainty', weight: 1.5, reason: '典型风险兜底/前瞻免责措辞' },
  { term: '可能', category: 'uncertainty', weight: 0.9, reason: '条件性假设与对冲语态' },
  { term: '审慎', category: 'uncertainty', weight: 1.1, reason: '管理层转为防守型资本配置' },
  { term: '温和压力', category: 'uncertainty', weight: 1.2, reason: '委婉提示利润率边际承压' },
  { term: '审批周期', category: 'uncertainty', weight: 1.1, reason: 'ToB 签约转化节奏拉长信号' },
  { term: '周期', category: 'uncertainty', weight: 0.8, reason: '受宏观或行业周期影响' },

  // Uncertainty / Hedging terms (EN)
  { term: 'headwinds', category: 'uncertainty', weight: 1.5, reason: 'External or industry drag on performance' },
  { term: 'volatility', category: 'uncertainty', weight: 1.4, reason: 'Higher variance in FX, inputs, or demand' },
  { term: 'uncertain', category: 'uncertainty', weight: 1.6, reason: 'Explicit visibility hedge in MD&A' },
  { term: 'potential', category: 'uncertainty', weight: 1.0, reason: 'Contingent risk language' },
  { term: 'could', category: 'uncertainty', weight: 0.9, reason: 'Modal hedging word (Loughran-McDonald)' },
  { term: 'guidance', category: 'uncertainty', weight: 0.9, reason: 'Forward-looking expectation sensitivity' },
  { term: 'macroeconomic', category: 'uncertainty', weight: 1.1, reason: 'Macro sensitivity disclosure' },

  // Risk & Red Flag terms (ZH)
  { term: '商誉减值', category: 'risk', weight: 2.3, redFlag: '商誉减值风险', reason: '历史并购标的业绩不达标，直接侵蚀净利润与净资产' },
  { term: '资产减值', category: 'risk', weight: 2.1, redFlag: '资产减值风险', reason: '固定资产或无形资产可收回金额下降' },
  { term: '债务契约', category: 'risk', weight: 2.3, redFlag: '债务违约/契约条款预警', reason: '触发银行授信或债券契约限制，可能引发抽贷或再融资困难' },
  { term: '坏账计提', category: 'risk', weight: 2.0, redFlag: '应收账款坏账风险', reason: '客户信用恶化导致应收账款回收困难' },
  { term: '存货跌价', category: 'risk', weight: 1.9, redFlag: '存货滞销与跌价风险', reason: '库存积压或产品降价侵蚀毛利' },
  { term: '产能过剩', category: 'risk', weight: 1.8, redFlag: '行业产能过剩与价格战', reason: '供需格局恶化压制行业盈利中枢' },
  { term: '流动性偏紧', category: 'risk', weight: 2.0, redFlag: '短期流动性紧张', reason: '现金储备覆盖短期刚性兑付的安全垫不足' },
  { term: '偿债压力', category: 'risk', weight: 2.0, redFlag: '偿债与再融资压力', reason: '高息负债或短期到期债务带来现金流挤压' },
  { term: '持续亏损', category: 'risk', weight: 2.2, redFlag: '主营业务持续亏损', reason: '造血能力受损，可能持续消耗净资产' },
  { term: '净亏损', category: 'risk', weight: 2.0, redFlag: '当期录得净亏损', reason: '归母净利润跌入负区间' },
  { term: '重组费用', category: 'risk', weight: 1.7, redFlag: '关店/重组阵痛', reason: '业务收缩带来一次性现金与利润冲击' },
  { term: '延期风险', category: 'risk', weight: 1.6, redFlag: '项目/在建工程延期', reason: '资本开支回报周期拉长' },
  { term: '回款周期拉长', category: 'risk', weight: 1.8, redFlag: '下游回款恶化', reason: '账面收入难以顺利转化为经营现金流' },
  { term: '同比下降', category: 'risk', weight: 1.6, reason: '核心规模出现负增长' },
  { term: '价格竞争', category: 'risk', weight: 1.4, reason: '行业内卷压低定价权' },
  { term: '折扣竞争', category: 'risk', weight: 1.5, reason: '促销让利侵蚀毛利率' },
  { term: '下滑', category: 'risk', weight: 1.5, reason: '关键经营指标回落' },
  { term: '亏损', category: 'risk', weight: 1.8, reason: '盈利能力跌破盈亏线' },
  { term: '攀升', category: 'risk', weight: 1.2, reason: '成本、负债或费用率上行' },
  { term: '压力', category: 'risk', weight: 1.2, reason: '经营或财务端存在负面挤压' },
  { term: '风险', category: 'risk', weight: 1.3, reason: '显性风险披露项' },
  { term: '走弱', category: 'risk', weight: 1.4, reason: '终端需求景气度下行' },

  // Risk & Red Flag terms (EN)
  { term: 'regulatory scrutiny', category: 'risk', weight: 2.0, redFlag: 'Regulatory Scrutiny', reason: 'Heightened compliance or enforcement risk' },
  { term: 'margin compression', category: 'risk', weight: 1.9, redFlag: 'Margin Compression', reason: 'Pricing pressure or cost inflation eroding margins' },
  { term: 'credit tightening', category: 'risk', weight: 1.8, redFlag: 'Credit Tightening', reason: 'Financing conditions tightening for firm or customers' },
  { term: 'merchant churn', category: 'risk', weight: 1.8, redFlag: 'Customer/Merchant Churn', reason: 'Retention erosion threatens recurring revenue' },
  { term: 'adversely', category: 'risk', weight: 1.6, reason: 'Negative materiality disclosure word' },
  { term: 'impairment', category: 'risk', weight: 2.1, redFlag: 'Asset/Goodwill Impairment', reason: 'Write-down of carrying asset value' },
  { term: 'covenant', category: 'risk', weight: 2.1, redFlag: 'Debt Covenant Risk', reason: 'Risk of breaching lender financial ratios' },
  { term: 'restructuring', category: 'risk', weight: 1.7, redFlag: 'Restructuring Charges', reason: 'Operational downsizing or turnaround cost' },
  { term: 'default', category: 'risk', weight: 2.3, redFlag: 'Default Risk', reason: 'Credit or counterparty default exposure' },
  { term: 'decline', category: 'risk', weight: 1.5, reason: 'Negative trajectory in volume or revenue' },
  { term: 'loss', category: 'risk', weight: 1.7, reason: 'Negative earnings or write-off' },
  { term: 'churn', category: 'risk', weight: 1.6, reason: 'Customer attrition risk' }
];

const SORTED_LEXICON = [...LEXICON].sort((a, b) => b.term.length - a.term.length);

function isAsciiTerm(term) {
  return /^[a-zA-Z0-9\s/-]+$/.test(term);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function round1(val) {
  return Math.round(val * 10) / 10;
}

function round2(val) {
  return Math.round(val * 100) / 100;
}

/**
 * Analyze bilingual financial report text for sentiment, hedging, red flags, and explainable highlight spans.
 */
export function analyzeText(text = '') {
  const source = String(text || '');
  if (!source.trim()) {
    return {
      charCount: 0,
      sentenceCount: 0,
      counts: { positive: 0, uncertainty: 0, risk: 0 },
      weighted: { positive: 0, uncertainty: 0, risk: 0 },
      netToneIndex: 0,
      toneScore: 50,
      hedgingRatio: 0,
      toneLabel: '待输入文本',
      spans: [],
      topKeywords: { positive: [], uncertainty: [], risk: [] },
      redFlags: []
    };
  }

  const occupied = new Uint8Array(source.length);
  const spans = [];

  for (const entry of SORTED_LEXICON) {
    const escaped = escapeRegExp(entry.term);
    const regex = isAsciiTerm(entry.term)
      ? new RegExp(`(?<![a-zA-Z])${escaped}(?![a-zA-Z])`, 'gi')
      : new RegExp(escaped, 'g');

    let match;
    while ((match = regex.exec(source)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      let overlaps = false;
      for (let i = start; i < end; i++) {
        if (occupied[i]) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) {
        for (let i = start; i < end; i++) occupied[i] = 1;
        spans.push({
          start,
          end,
          matchedText: match[0],
          term: entry.term,
          category: entry.category,
          weight: entry.weight,
          reason: entry.reason,
          redFlag: entry.redFlag || null
        });
      }
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const counts = { positive: 0, uncertainty: 0, risk: 0 };
  const weighted = { positive: 0, uncertainty: 0, risk: 0 };
  const freqByCategory = { positive: new Map(), uncertainty: new Map(), risk: new Map() };
  const redFlagSet = new Map();

  for (const s of spans) {
    counts[s.category] += 1;
    weighted[s.category] += s.weight;
    const map = freqByCategory[s.category];
    map.set(s.term, (map.get(s.term) || 0) + 1);
    if (s.redFlag && !redFlagSet.has(s.redFlag)) {
      redFlagSet.set(s.redFlag, { label: s.redFlag, term: s.matchedText, reason: s.reason });
    }
  }

  const totalSignalWeight = weighted.positive + weighted.risk + weighted.uncertainty * 0.45;
  const rawNet =
    totalSignalWeight > 0
      ? (weighted.positive - weighted.risk - weighted.uncertainty * 0.25) / totalSignalWeight
      : 0;
  const netToneIndex = round2(clamp(rawNet, -1, 1));
  const toneScore = Math.round(clamp((netToneIndex + 1) * 50, 0, 100));

  const totalCount = counts.positive + counts.uncertainty + counts.risk;
  const hedgingRatio = totalCount > 0 ? round1((counts.uncertainty / totalCount) * 100) : 0;

  let toneLabel = '中性平衡';
  if (toneScore >= 72) toneLabel = '显著乐观';
  else if (toneScore >= 58) toneLabel = '温和偏多';
  else if (toneScore <= 28) toneLabel = '明显承压 / 防御';
  else if (toneScore <= 42) toneLabel = '谨慎偏空';

  const toTopList = (map) =>
    [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([term, count]) => ({ term, count }));

  const sentences = source
    .split(/[。！？.!?\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    charCount: source.replace(/\s+/g, '').length,
    sentenceCount: sentences.length,
    counts,
    weighted: {
      positive: round1(weighted.positive),
      uncertainty: round1(weighted.uncertainty),
      risk: round1(weighted.risk)
    },
    netToneIndex,
    toneScore,
    hedgingRatio,
    toneLabel,
    spans,
    topKeywords: {
      positive: toTopList(freqByCategory.positive),
      uncertainty: toTopList(freqByCategory.uncertainty),
      risk: toTopList(freqByCategory.risk)
    },
    redFlags: [...redFlagSet.values()]
  };
}

/**
 * Extract structured financial numbers from raw Chinese or English earnings text.
 */
export function extractMetricsFromText(text = '') {
  const src = String(text || '');
  const extracted = {};

  const grab = (patterns) => {
    for (const { re, negate } of patterns) {
      const m = src.match(re);
      if (m && m[1] !== undefined) {
        const val = parseFloat(m[1].replace(/,/g, ''));
        if (!Number.isNaN(val)) {
          return negate ? -Math.abs(val) : val;
        }
      }
    }
    return undefined;
  };

  const revenue = grab([
    { re: /(?:总营收|营业收入|营收)(?:达到|为|实现|录得)?\s*(?:约)?\s*([0-9]+(?:\.[0-9]+)?)/ },
    { re: /revenue\s+(?:grew|rose|increased|declined|fell)[^\n]{0,50}?\bto\s+\$?\s*([0-9]+(?:\.[0-9]+)?)/i },
    { re: /revenue\s+(?:of|was|reached)\s+\$?\s*([0-9]+(?:\.[0-9]+)?)/i }
  ]);
  if (revenue !== undefined) extracted.revenue = revenue;

  const revenueGrowth = grab([
    { re: /同比(?:高速)?增长\s*([0-9]+(?:\.[0-9]+)?)\s*%/ },
    { re: /同比(?:下降|下滑|减少)\s*([0-9]+(?:\.[0-9]+)?)\s*%/, negate: true },
    { re: /revenue\s+grew\s+([0-9]+(?:\.[0-9]+)?)\s*%/i },
    { re: /revenue\s+(?:declined|fell|decreased)\s+([0-9]+(?:\.[0-9]+)?)\s*%/i, negate: true }
  ]);
  if (revenueGrowth !== undefined) extracted.revenueGrowth = revenueGrowth;

  const grossMargin = grab([
    { re: /毛利率(?:提升至|下滑至|达到|为|维持在)?\s*([0-9]+(?:\.[0-9]+)?)\s*%/ },
    { re: /gross\s+margin\s+(?:expanded\s+to|declined\s+to|was|of|reached)?\s*([0-9]+(?:\.[0-9]+)?)\s*%/i }
  ]);
  if (grossMargin !== undefined) extracted.grossMargin = grossMargin;

  const netIncome = grab([
    { re: /(?:录得|实现)?净亏损\s*([0-9]+(?:\.[0-9]+)?)/, negate: true },
    { re: /净利润(?:达到|为|仅|约)?\s*(-?[0-9]+(?:\.[0-9]+)?)/ },
    { re: /\$?\s*(-?[0-9]+(?:\.[0-9]+)?)\s*[MB]?\s+in\s+net\s+income/i },
    { re: /net\s+income\s+(?:of|was|reached)?\s*\$?\s*(-?[0-9]+(?:\.[0-9]+)?)/i },
    { re: /net\s+loss\s+(?:of|was)?\s*\$?\s*([0-9]+(?:\.[0-9]+)?)/i, negate: true }
  ]);
  if (netIncome !== undefined) extracted.netIncome = netIncome;

  const operatingCashFlow = grab([
    { re: /经营性?现金流(?:净额)?(?:达|达到|为|净流出)?\s*[（(]?\s*(-?[0-9]+(?:\.[0-9]+)?)/ },
    { re: /经营性?现金流[^0-9-]{0,12}[（(]\s*(-?[0-9]+(?:\.[0-9]+)?)/ },
    { re: /\$?\s*(-?[0-9]+(?:\.[0-9]+)?)\s*[MB]?\s+in\s+operating\s+cash\s+flow/i },
    { re: /operating\s+cash\s+flow\s+(?:of|was|reached)?\s*\$?\s*(-?[0-9]+(?:\.[0-9]+)?)/i }
  ]);
  if (operatingCashFlow !== undefined) extracted.operatingCashFlow = operatingCashFlow;

  const rdExpense = grab([
    { re: /研发(?:费用)?(?:投入|支出|为|达)?\s*([0-9]+(?:\.[0-9]+)?)/ },
    { re: /R&D\s+(?:expense|spending)?\s*(?:of|was)?\s*\$?\s*([0-9]+(?:\.[0-9]+)?)/i }
  ]);
  if (rdExpense !== undefined) extracted.rdExpense = rdExpense;

  return extracted;
}

/**
 * Compute financial ratios, DuPont ROE decomposition, 5-dimension health scores, and risk alerts.
 */
export function analyzeFinancials(rawMetrics = {}) {
  const m = {
    revenue: Number(rawMetrics.revenue) || 0,
    revenueGrowth: Number(rawMetrics.revenueGrowth) || 0,
    netIncome: Number(rawMetrics.netIncome) || 0,
    grossMargin: Number(rawMetrics.grossMargin) || 0,
    operatingCashFlow: Number(rawMetrics.operatingCashFlow) || 0,
    totalAssets: Number(rawMetrics.totalAssets) || 0,
    totalLiabilities: Number(rawMetrics.totalLiabilities) || 0,
    currentAssets: Number(rawMetrics.currentAssets) || 0,
    currentLiabilities: Number(rawMetrics.currentLiabilities) || 0,
    rdExpense: Number(rawMetrics.rdExpense) || 0
  };

  const equity = round2(m.totalAssets - m.totalLiabilities);
  const netMargin = m.revenue > 0 ? round1((m.netIncome / m.revenue) * 100) : 0;
  const assetTurnover = m.totalAssets > 0 ? round2(m.revenue / m.totalAssets) : 0;
  const equityMultiplier = equity > 0 ? round2(m.totalAssets / equity) : null;
  const roe = equity > 0 ? round1((m.netIncome / equity) * 100) : null;
  const roa = m.totalAssets > 0 ? round1((m.netIncome / m.totalAssets) * 100) : 0;
  const debtRatio = m.totalAssets > 0 ? round1((m.totalLiabilities / m.totalAssets) * 100) : 0;
  const currentRatio = m.currentLiabilities > 0 ? round2(m.currentAssets / m.currentLiabilities) : null;
  const ocfMargin = m.revenue > 0 ? round1((m.operatingCashFlow / m.revenue) * 100) : 0;
  const rdRatio = m.revenue > 0 ? round1((m.rdExpense / m.revenue) * 100) : 0;
  const ocfToNetIncome =
    m.netIncome > 0 ? round2(m.operatingCashFlow / m.netIncome) : null;

  // 1. Profitability score (0-100)
  const gmSub = clamp((m.grossMargin / 65) * 100, 0, 100);
  const nmSub = clamp(((netMargin + 10) / 35) * 100, 0, 100);
  const roeSub = roe === null ? 15 : clamp(((roe + 5) / 28) * 100, 0, 100);
  const profitability = Math.round(gmSub * 0.35 + nmSub * 0.35 + roeSub * 0.3);

  // 2. Growth score (0-100)
  const revGrowthSub = clamp(((m.revenueGrowth + 15) / 45) * 100, 0, 100);
  const rdBonus = clamp((rdRatio / 18) * 100, 0, 100);
  const growth = Math.round(revGrowthSub * 0.78 + rdBonus * 0.22);

  // 3. Cash quality score (0-100)
  let cashConvSub;
  if (m.netIncome > 0) {
    cashConvSub = clamp(((m.operatingCashFlow / m.netIncome + 0.3) / 1.5) * 100, 0, 100);
  } else {
    cashConvSub = m.operatingCashFlow > 0 ? 48 : 12;
  }
  const ocfMarginSub = clamp(((ocfMargin + 10) / 35) * 100, 0, 100);
  const cashQuality = Math.round(cashConvSub * 0.6 + ocfMarginSub * 0.4);

  // 4. Solvency score (0-100)
  const debtSub = clamp(((90 - debtRatio) / 60) * 100, 0, 100);
  const crSub = currentRatio === null ? 50 : clamp(((currentRatio - 0.5) / 1.8) * 100, 0, 100);
  const solvency = Math.round(debtSub * 0.55 + crSub * 0.45);

  // 5. Efficiency score (0-100)
  const turnSub = clamp((assetTurnover / 1.0) * 100, 0, 100);
  const roaSub = clamp(((roa + 4) / 18) * 100, 0, 100);
  const efficiency = Math.round(turnSub * 0.45 + roaSub * 0.55);

  const financialScore = Math.round(
    profitability * 0.26 +
      cashQuality * 0.24 +
      solvency * 0.22 +
      growth * 0.16 +
      efficiency * 0.12
  );

  let rating = 'C';
  let ratingLabel = '高危预警';
  if (financialScore >= 85) {
    rating = 'A+';
    ratingLabel = '财务卓越';
  } else if (financialScore >= 75) {
    rating = 'A';
    ratingLabel = '稳健优质';
  } else if (financialScore >= 64) {
    rating = 'B+';
    ratingLabel = '整体良好';
  } else if (financialScore >= 52) {
    rating = 'B';
    ratingLabel = '结构承压';
  } else if (financialScore >= 40) {
    rating = 'C+';
    ratingLabel = '风险关注';
  }

  // Automatic rule-based fundamental alerts
  const alerts = [];
  if (m.netIncome < 0) {
    alerts.push({
      severity: 'high',
      title: '盈利跌破盈亏线',
      detail: `当期净利润为 ${m.netIncome}，净利率 ${netMargin}%，需关注亏损收窄路径与一次性减值占比。`
    });
  }
  if (m.netIncome > 0 && m.operatingCashFlow < 0) {
    alerts.push({
      severity: 'high',
      title: '纸面富贵（利润与现金流背离）',
      detail: `账面盈利 ${m.netIncome}，但经营性现金流为 ${m.operatingCashFlow}，需核查应收账款激增或存货积压。`
    });
  } else if (ocfToNetIncome !== null && ocfToNetIncome < 0.7) {
    alerts.push({
      severity: 'medium',
      title: '盈利现金转化率偏低',
      detail: `经营现金流 / 净利润仅为 ${ocfToNetIncome}x（理想值 ≥ 1.0x），回款效率有待提升。`
    });
  }
  if (debtRatio >= 70) {
    alerts.push({
      severity: 'high',
      title: '高财务杠杆警戒',
      detail: `资产负债率高达 ${debtRatio}%（权益乘数 ${equityMultiplier ?? 'N/A'}x），利率上行或行业下行期偿债弹性较弱。`
    });
  }
  if (currentRatio !== null && currentRatio < 1.0) {
    alerts.push({
      severity: 'high',
      title: '短期流动性缺口',
      detail: `流动比率为 ${currentRatio}x（< 1.0x 警戒线），流动资产不足以完全覆盖一年内到期流动负债。`
    });
  }
  if (m.revenueGrowth < 0) {
    alerts.push({
      severity: 'medium',
      title: '营收规模同比收缩',
      detail: `营收增速为 ${m.revenueGrowth}%，需结合行业景气度与同店/客户流失率判断是周期性还是结构性衰退。`
    });
  }
  if (alerts.length === 0) {
    alerts.push({
      severity: 'low',
      title: '财务结构健康，未触发核心红线',
      detail: `盈利质量、流动性（流动比率 ${currentRatio ?? '-'}x）与杠杆水平（负债率 ${debtRatio}%）均处于稳健区间。`
    });
  }

  return {
    metrics: m,
    ratios: {
      equity,
      netMargin,
      assetTurnover,
      equityMultiplier,
      roe,
      roa,
      debtRatio,
      currentRatio,
      ocfMargin,
      ocfToNetIncome,
      rdRatio
    },
    dimensions: {
      profitability,
      growth,
      cashQuality,
      solvency,
      efficiency
    },
    financialScore,
    rating,
    ratingLabel,
    alerts
  };
}

/**
 * Cross-check NLP management tone against objective financial fundamentals.
 */
export function detectDivergence(nlp, fin) {
  const gap = nlp.toneScore - fin.financialScore;

  // Also check hype condition: optimistic tone while OCF < 0 or high leverage
  const hasCashOrDebtStrain =
    fin.metrics.operatingCashFlow < 0 ||
    fin.ratios.debtRatio >= 70 ||
    (fin.ratios.currentRatio !== null && fin.ratios.currentRatio < 1.0);

  if (gap >= 15 || (nlp.toneScore >= 58 && hasCashOrDebtStrain && fin.financialScore < 58)) {
    return {
      status: 'optimism_bias',
      badge: '言行背离 · 过度乐观预警',
      level: 'warning',
      gap,
      summary:
        '管理层文本语调明显乐观于客观财务基本面（如现金流或偿债安全垫不足），存在“重叙事、轻现金流”或预期透支风险。',
      analystQuestions: [
        '高增长订单转化为经营性现金流的回款周期预计何时拐头改善？',
        '当前资产负债率与短期借款到期结构下，是否已有再融资或资本开支削减预案？',
        '管理层对下半年/全年指引所依赖的核心毛利率假设是否已充分计入价格竞争？'
      ]
    };
  }

  if (gap <= -15) {
    return {
      status: 'conservative_tone',
      badge: '审慎克制 · 预期管理充分',
      level: 'info',
      gap,
      summary:
        '公司财务基本面表现稳健甚至优异，但管理层措辞较为克制并主动提示外部风险，通常有利于降低市场预期差风险。',
      analystQuestions: [
        '管理层在财报中反复提示的宏观/汇率/供应链扰动，在最新季度订单中是否已实际体现？',
        '充沛的自由现金流未来将如何在研发投入、回购分红与并购之间配置？'
      ]
    };
  }

  return {
    status: 'aligned',
    badge: '言行一致 · 披露可信度高',
    level: 'ok',
    gap,
    summary:
      '管理层措辞情绪与客观财务指标高度匹配，未发现明显的粉饰或预期偏差，信息披露透明度较好。',
    analystQuestions:
      fin.financialScore >= 65
        ? [
            '当前高毛利与高现金转化率的核心壁垒是什么？竞争对手模仿周期有多长？',
            '研发投入占营收比例提升后，新产品线的商业化变现节奏如何追踪？'
          ]
        : [
            '管理层提出的降本增效或架构重组举措，量化到毛利率和费用率上的目标节点是什么？',
            '若行业需求进一步走弱，公司最坏情景下的现金跑道（Cash Runway）有多长？'
          ]
  };
}

/**
 * Run complete integrated diagnosis and produce a Markdown research brief.
 */
export function runFullDiagnosis({ company = '未命名标的', period = '最新报告期', industry = '综合行业', text = '', metrics = {} }) {
  const nlp = analyzeText(text);
  const fin = analyzeFinancials(metrics);
  const divergence = detectDivergence(nlp, fin);

  const compositeScore = Math.round(fin.financialScore * 0.72 + nlp.toneScore * 0.28);

  const markdownBrief = [
    `# ${company} — 财报情绪与财务健康诊断简报`,
    `- **报告期**：${period} ｜ **所属行业**：${industry}`,
    `- **综合健康指数**：${compositeScore} / 100（财务评级 **${fin.rating} · ${fin.ratingLabel}**）`,
    `- **管理层语调**：${nlp.toneLabel}（语调分 ${nlp.toneScore}/100，对冲词占比 ${nlp.hedgingRatio}%）`,
    `- **言行一致性检验**：${divergence.badge}（语调与基本面分差 ${divergence.gap >= 0 ? '+' : ''}${divergence.gap}）`,
    '',
    '## 1. 杜邦分解与核心财务指标',
    `| 指标 | 数值 | 说明 |`,
    `| --- | --- | --- |`,
    `| 净资产收益率 (ROE) | ${fin.ratios.roe !== null ? fin.ratios.roe + '%' : 'N/A'} | 净利率 ${fin.ratios.netMargin}% × 资产周转 ${fin.ratios.assetTurnover}x × 权益乘数 ${fin.ratios.equityMultiplier ?? 'N/A'}x |`,
    `| 毛利率 / 净利率 | ${fin.metrics.grossMargin}% / ${fin.ratios.netMargin}% | 营收同比 ${fin.metrics.revenueGrowth >= 0 ? '+' : ''}${fin.metrics.revenueGrowth}% |`,
    `| 经营现金流 / 净利润 | ${fin.ratios.ocfToNetIncome !== null ? fin.ratios.ocfToNetIncome + 'x' : 'N/A (当期亏损)'} | 经营现金流 ${fin.metrics.operatingCashFlow}（现金流利润率 ${fin.ratios.ocfMargin}%） |`,
    `| 资产负债率 / 流动比率 | ${fin.ratios.debtRatio}% / ${fin.ratios.currentRatio ?? 'N/A'}x | 研发费用率 ${fin.ratios.rdRatio}% |`,
    '',
    '## 2. NLP 文本风险红旗与基本面预警',
    ...(nlp.redFlags.length
      ? nlp.redFlags.map((f) => `- **[文本红旗] ${f.label}**（命中词：“${f.term}”）：${f.reason}`)
      : ['- 文本中未命中高危财务红旗关键词。']),
    ...fin.alerts.map((a) => `- **[财务诊断] ${a.title}**：${a.detail}`),
    '',
    '## 3. 言行背离评估与分析师追问清单',
    `> ${divergence.summary}`,
    '',
    ...divergence.analystQuestions.map((q, idx) => `${idx + 1}. ${q}`)
  ].join('\n');

  return {
    company,
    period,
    industry,
    compositeScore,
    nlp,
    fin,
    divergence,
    markdownBrief
  };
}
