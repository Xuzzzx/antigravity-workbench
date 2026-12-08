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
