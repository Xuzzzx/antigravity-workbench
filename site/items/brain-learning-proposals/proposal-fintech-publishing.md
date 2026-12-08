# Learning Proposal: Reusable FinTech Research & macOS Document Publishing Skills

Based on our recent **EF5560 FinTech Company Case (Lemonade)** workflow, two distinct failure-and-fix patterns emerged that are directly reusable across future financial research, coursework reports, and local document/PDF/Word publishing on macOS.

---

## 1. Existing Customizations & Discovery Check

- **Schema & Conventions Verified**: Checked `agy-customizations` (`SKILL.md`, `docs/rules.md`, `docs/skills.md`, `docs/json_configs.md`).
- **Workspace Check**: Inspected `/Users/xuzx/.gemini/antigravity/scratch/` and `/Users/xuzx/.gemini/antigravity/scratch/ef5560-lemonade-case/` — neither contains a `.agents/` directory, `GEMINI.md`, or `AGENTS.md`.
- **Global Directory Note**: Checking `~/.gemini/config/` inside the standard terminal sandbox returned `Operation not permitted`. No existing configuration files have been modified; before writing to `~/.gemini/config/` (after your approval), we will check for any existing skills there to avoid collisions.

---

## 2. Classification: Why Skills (Not Always-On Rules)

Both learnings are proposed as **Skills** (`skills/<name>/SKILL.md`) rather than global `always_on` Rules (`GEMINI.md` / `AGENTS.md`):
- **Progressive Disclosure & Context Budget**: Following `agy-customizations/docs/rules.md` and `docs/skills.md`, keeping domain-specific SEC auditing checklists and macOS Chrome/Matplotlib/OOXML toolchains inside on-demand Skills avoids consuming the 20,000-token global rules budget during unrelated coding tasks, while activating automatically whenever you do company/financial analysis or PDF/DOCX publishing.
- **Target Scope Recommendation**:
  - **Recommended — Global (`~/.gemini/config/skills/`)**: Makes both skills available across all future courses and projects (`5740-quiz`, `ef5560-lemonade-case`, future sessions with no active workspace). *(Requires one-time user approval for writing outside the workspace.)*
  - **Alternative — Workspace-Scoped (`/Users/xuzx/.gemini/antigravity/scratch/ef5560-lemonade-case/.agents/skills/`)**: Stays strictly inside this project folder if you prefer not to touch global config.

---

## 3. Proposed Skill 1: `sec-financial-case-report`

### Root Cause & Observed Fixes
- **Issue**: Initial web-search summaries introduced quarterly-vs.-annual confusion (`94%`/`83%` vs. annual `90%`/`85%`), unreconciled FY2022/FY2025 base numbers (`$339.7M` vs. `$347.0M` Net Loss & LAE; `-$112.5M` vs. `-$118.1M` Adjusted EBITDA), unverified fixed financing rates (`~9.8%` vs. SEC 8-K/10-Q contractual formulas), wrong SEC filing months (`Progressive Feb` vs. `March 2, 2026`), and mixed stock-vs.-flow peer scale multiples (`67x` IFP/NPW vs. same-basis `~108.9x` / `~95.0x` NPW).
- **Fix**: Auditing against primary SEC EDGAR filings (`10-K`, `10-Q`, `8-K`, `Exhibit 13`, Shareholder Letter appendices, earnings call transcripts), enforcing three accounting reconciliation identities, separating ex-CAT vs. Attritional loss ratios, and adopting cautious cross-company comparability footnotes.

### Proposed Target Path
`~/.gemini/config/skills/sec-financial-case-report/SKILL.md`

### Exact Proposed File Content

```markdown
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
```

---

## 4. Proposed Skill 2: `macos-document-publishing`

### Root Cause & Observed Fixes
- **Issue**:
  1. `python-docx`, `reportlab`, `weasyprint`, and `libreoffice` were unavailable in the sandboxed macOS Python environment.
  2. Matplotlib misparsed `$` currency pairs inside chart labels as italic LaTeX math and failed to write to `~/.matplotlib`.
  3. Headless Google Chrome failed with `Operation not permitted` on its default profile path inside the sandbox.
  4. Revising dense HTML reports pushed strict 10-page A4 limits to 11 pages, Unicode minus `−` wrapped awkwardly or dropped in extractors, and sibling deliverables risked drifting out of sync.
- **Fix**: Built a reliable sandboxed pipeline (`MPLCONFIGDIR=/tmp/mpl_cache`, `text.parse_math: False`, Chrome `--user-data-dir=/tmp/chrome_pdf_profile`, pure-Python OOXML `.docx` with `PIL` EMU sizing, PyMuPDF PNG page inspection, automated stale/required-token scans, and strict single-file scope discipline).

### Proposed Target Path
`~/.gemini/config/skills/macos-document-publishing/SKILL.md`

### Exact Proposed File Content

```markdown
---
name: macos-document-publishing
description: >-
  Build, compile, and audit publication-grade charts, strict page-limited PDFs,
  and editable Word (.docx) documents on macOS without python-docx or LibreOffice.
  Use when generating Matplotlib financial charts, compiling HTML to PDF with
  headless Chrome, creating pure-OOXML .docx files, or syncing bilingual/revised
  report deliverables.
---

# macOS Sandboxed Document & Chart Publishing

## 1. Matplotlib Charts (Financial & CJK)
- Set `os.environ["MPLCONFIGDIR"] = "/tmp/mpl_cache"` before importing `matplotlib`.
- Always set `"text.parse_math": False` in `plt.rcParams` when labels contain
  currency `$` signs so pairs of `$` never trigger italic LaTeX math mode.
- For Simplified Chinese charts on macOS, configure:
  `"font.sans-serif": ["PingFang SC", "Hiragino Sans GB", "Heiti SC", "Arial Unicode MS"]`
  and `"axes.unicode_minus": False`.
- Save at `dpi=300` with `bbox_inches="tight"`, then inspect every PNG via `read_file`
  to verify zero overlapping text or clipped borders.

## 2. Strict Page-Limited HTML-to-PDF via Headless Chrome
Run Chrome inside the sandbox using a `/tmp` user-data directory (do not bypass
sandbox just for PDF export):
```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --no-sandbox \
  --user-data-dir=/tmp/chrome_pdf_profile \
  --no-pdf-header-footer \
  --print-to-pdf="<output.pdf>" "file://<absolute_input.html>"
```
- **Numeric Formatting**: Use standard ASCII `-` for negative financial values
  and wrap negative currency tokens in `<span style="white-space: nowrap;">`
  so `-` never detaches from `$165.5M` across line breaks or drops in text extractors.
- **Visual & Page-Limit Verification**: Always verify exact page count with `pymupdf`
  (`doc.page_count`), render pages to PNG (`get_pixmap(dpi=150)`), and inspect
  via `read_file` to catch spillover pages or clipped callouts.

## 3. Dependency-Free Editable `.docx` Generation
When `python-docx` is unavailable:
- Assemble a valid ECMA-376 OOXML `.docx` archive using Python stdlib `zipfile`
  (`word/document.xml`, `styles.xml`, `settings.xml`, `header1.xml`, `footer1.xml`,
  `[Content_Types].xml`, `_rels/.rels`, `word/_rels/document.xml.rels`).
- Use `PIL.Image` to read chart pixel dimensions and compute aspect-locked EMU sizes
  (`914400 * inches`) inside `<wp:inline>` / `<w:drawing>`.
- Validate every `.docx` with:
  1. `unzip -t <file.docx>`
  2. Python `xml.etree.ElementTree.fromstring` on all `.xml` and `.rels` entries
  3. `pandoc -f docx -t plain` and `textutil -convert txt -stdout`

## 4. Cross-Deliverable Sync & Scope Discipline
- **Bilingual Parity**: When generating a translated PDF copy, create dedicated
  translated chart assets (e.g., `figures_zh/`) and preserve 1:1 page/exhibit parity.
- **Automated Token Audit**: After revising numbers across HTML, PDF, DOCX, and
  charts, extract text from every output (`pymupdf` + `textutil`) and run an
  automated scan checking `0 hits` for retired/stale numbers and `100% presence`
  for verified values. Flag any un-synced companion files (e.g., slide/video scripts).
- **Single-File Scope**: When the user explicitly asks to create a single standalone
  file (e.g., a checklist or memo), inspect the workspace for current filenames and
  do not overwrite or regenerate sibling deliverables.
```

---

## 5. Questions for Your Review

Please let me know via feedback/reply:
1. **Approve both skills (`sec-financial-case-report` and `macos-document-publishing`)**, or would you like to merge/adjust/drop either one?
2. **Install Scope**: Should I install them **globally** in `~/.gemini/config/skills/` *(Recommended — will prompt for sandbox bypass to write outside workspace)*, or **locally** in `/Users/xuzx/.gemini/antigravity/scratch/ef5560-lemonade-case/.agents/skills/`?
