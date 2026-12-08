---
name: interactive-quiz-webapp
description: >-
  Build, audit, and package self-contained offline single-file HTML course exam quiz
  web apps with randomized chapter sampling, option shuffling, per-option wrong-answer
  rationales, embedded SVG/tables, and custom reaction images. Use when consolidating
  multi-chapter course quizzes, parsing exported Gemini Canvas HTML/DOCX quiz banks,
  or building interactive exam review pages.
---

# Offline Interactive Course Quiz Web App Builder

## 1. Lossless Question Extraction
- **Gemini shared links with Canvas cards**: Canvas "Code" views are login-gated on unauthenticated share pages, and Gemini's auto-compressed `.md` summaries frequently drop questions or misnumber chapters. Ask early for exported HTML/DOCX files (or browser sign-in) rather than scrolling 50+ unauthenticated turns.
- **DOCX-wrapped HTML parsing**: Extract paragraphs with Python stdlib `zipfile` + `xml.etree.ElementTree`, then evaluate the extracted `<script>` inside Node.js `vm.runInNewContext` with lightweight DOM stubs to serialize `RAW_QUESTIONS`, tables, and inline SVGs into canonical JSON with zero transcription errors.
- **Verify missing math tokens against local course files**: When quiz exports drop KaTeX numbers, cross-check against local lecture PDFs (`pymupdf`) or SAS output logs rather than guessing.

## 2. Shuffle-Safe Data Schema & Per-Option Rationales
- Attach every rationale directly to its option object:
  ```json
  { "text": "...", "isCorrect": true, "rationale": "..." }
  ```
- **Never hardcode option letters** (`选项 A/B/C/D`, `A 项`) inside `rationale` text; render dynamic shuffled letters (`A`–`D`) from UI layout order so option randomization never produces stale letter references.
- Auto-flag options matching `all of the above`, `none of the above`, or `both A and B` with `keepOptionOrder: true`.
- Strip static `Q1 · ` prefixes from topic tags so randomized question order stays clean.
- Run a build-time validator asserting: exact chapter/question counts, 4 options per question, exactly 1 `isCorrect: true`, non-empty rationales, and 0 static letter regex hits.

## 3. 100% Offline Single-File Packaging & Media
- **Zero external dependencies**: No Tailwind CDN, Google Fonts, or icon CDNs; fail the build if `http://` or `https://` appears in output HTML. Normalize any Tailwind-wrapped SVG cards into semantic inline CSS classes.
- **Dark-mode SVG safety**: Wrap imported dark-ink `<svg>` diagrams inside a fixed light surface (e.g., `#f8fafc`) so labels and arrows remain high-contrast in Dark Mode.
- **Embedded reaction/sticker images**:
  - Process with Pillow: `ImageOps.exif_transpose`, convert to RGB, `thumbnail((640, 640))`, JPEG `quality=82`, encode as Base64 data URIs.
  - Use `object-fit: contain` (never crop faces) and set `min-height: 200px` on modal `<img>` so small meme stickers scale cleanly instead of appearing microscopic.
  - Keep non-repeating random selection (`prevIdx` guard) and support both shared caption pools, 1-to-1 paired captions, and score-gated conditional probabilities.

## 4. Automated & Visual Verification
1. **Logic & probability audit (Node.js VM)**: Render all questions answered, verify random draw diversity, verify 1-to-1 caption bindings, and run Monte Carlo trials (≥ 2,000 runs) for any conditional probability rules (e.g., 50% Easter egg only when score ≥ 4/5).
2. **Real visual check (Headless Chrome + `read_file`)**: Capture Light Mode, Dark Mode, SVG diagram questions, tables, reaction modals, and summary views. Inspect actual SVG branch labels against written rationales to catch diagram-explanation mismatches.
