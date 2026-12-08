---
name: sec-financial-case-report
description: >-
  Conduct rigorous financial and FinTech company case-study analysis and write
  SEC-verified business-model reports. Use when the user asks to analyze a public
  or FinTech company's business model, compare peers (e.g., unit economics, loss
  ratios, take rates), draft a financial case report, or audit numbers/dates
  against SEC filings (10-K, 10-Q, 8-K) and annual reports.
---

# SEC-Verified Financial & Case Study Reporting

## 1. Case Selection & Analytical Framing
- **Differentiated Case Selection**: When recommending company topics for graded
  case studies, proactively surface differentiated, data-transparent public
  companies outside crowded instructor/default example lists unless the user
  requests a listed company.
- **Follow the Money & Decouple Metrics**: Explicitly separate **Volume** (TPV,
  GMV, IFP, AUM), **Revenue** (gross vs. net/GAAP), and **Profit** (Adjusted
  EBITDA vs. GAAP Net Income), explaining accounting or reinsurance drivers when
  top-line revenue outpaces underlying volume.
- **Business Use Over Tech Jargon**: Focus on how technology changes unit
  economics, partner roles, and customer workflows rather than technical design,
  paired with a counterfactual test (what breaks without the tech, and what risks
  persist regardless).

## 2. Primary Filing Audit Checklist (Before Finalizing Any Draft)
Never treat secondary web-search summaries as final ground truth. Verify every
anchor figure against primary filings (`10-K`, `10-Q`, `8-K`, earnings call
transcripts):
1. **Period & Granularity Alignment**: Confirm annual (FY) metrics are not
   accidentally substituted with single-quarter spikes or TTM figures.
2. **Three Accounting Reconciliation Checks**:
   - Income statement bridge: `Total Revenue - Total Expense = Pre-Tax Income`
     and `Pre-Tax Income - Tax = GAAP Net Income`.
   - Ratio exactness: verify `Numerator / Denominator` matches reported KPI tables
     and explicitly note unrounded vs. officially rounded disclosures.
   - Quarterly-to-annual sum: verify `sum(Q1..Q4 Adjusted EBITDA) == FY Adjusted EBITDA`.
3. **Contractual & Segment Nuances**:
   - Distinguish broader exclusions (e.g., ex-all-CAT loss ratio) from narrower
     terms (e.g., Attritional loss ratio) and cite exact product-line drivers.
   - Quote actual SEC `8-K` / `10-Q` financing formulas (caps, benchmark spreads)
     rather than rough blended approximations unless explicitly labeled as estimates.
   - Distinguish nominal quota-share retention from net catastrophe exposure when
     separate excess-of-loss (XOL) layers or limits exist.
4. **Exact Filing Dates & Attribution**: Record exact SEC EDGAR filing/release
   dates (not approximate post-quarter months) and attribute verbal KPI claims
   (e.g., YTD cross-sales, guidance remarks) to dated earnings calls.

## 3. Apples-to-Apples Peer Benchmarking
- **Same-Basis Scale Multiples**: Never divide a full-year flow metric (e.g., NPW)
  by a period-end stock metric (e.g., IFP); compare NPW-to-NPW or NPE-to-NPE.
- **Explicit Denominator & Mix Caveats**: State when peer ratios use different
  denominators (e.g., statutory NPE vs. GAAP GEP/Total Revenue), net fee offsets,
  one-off policyholder credits, or distinct product mixes. Avoid claiming
  "identical underwriting accuracy" across mismatched portfolios.

## 4. Decision Checkpoints
- When encountering conflicting audit figures, debatable comparability phrasing,
  or multi-file update choices, pause and ask the user to decide before applying
  edits across deliverables.
