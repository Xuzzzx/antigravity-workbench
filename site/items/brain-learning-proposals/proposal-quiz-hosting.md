# Learning Proposal — 本次对话可复用经验沉淀

> [!NOTE]
> 本提案严格遵循 `agy-customizations` 规范，尚未修改任何全局配置文件。请审阅以下两项拟新增的全局技能（Global Skills），确认或提出修改意见后我再执行写入。

---

## 一、经验归类与设计决策

| 编号 | 提炼出的核心痛点与有效解法 | 分类 | 操作方式 | 目标路径 |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **微信/iPhone 分享静态 HTML 交互与国内直连托管**：规避 iOS 微信 QuickLook 禁用 JS、规避 `*.workers.dev` 在中国大陆免代理无法直连、处理 Netlify 2026+ 新团队默认 Private (`HTTP 401`) 拦截 | **Skill**（按需加载，不占全局常驻 Rule 预算） | **新建** | `~/.gemini/config/skills/wechat-static-html-hosting/SKILL.md` |
| **2** | **课程期末单文件交互刷题网页构建与校验**：无损解析 `.docx` 封装的 HTML/JS 题库、选项乱序零错位的四选项逐项解析结构、离线单文件 + SVG 暗色护眼 + 图片压缩与 Chrome 截图实测 | **Skill**（按需加载，与你现有的 `macos-document-publishing` 等学习技能同目录） | **新建** | `~/.gemini/config/skills/interactive-quiz-webapp/SKILL.md` |

> [!TIP]
> **为什么不修改 `cloudflare` / `netlify` 插件自带的 SKILL.md？**  
> 插件目录（`~/.gemini/config/plugins/`）会在插件更新时被覆盖；放在 `~/.gemini/config/skills/` 下的用户全局技能优先级高且永久保留，同时按需加载（Progressive Disclosure），不会消耗常驻规则（`defaultRulesBudget`）上下文额度。

---

## 二、提案 1：新建全局技能 `wechat-static-html-hosting`

### 根因与关键转折点
1. **iOS 微信/文件 App 静态预览限制**：直接发送 `.html` 附件在 iPhone 微信打开会走 iOS QuickLook，所有 `<script>` 被彻底禁用，页面看起来像“卡死无法交互”。
2. **中国大陆直连可达性差异**：Cloudflare 免费后缀 `*.workers.dev` 在大陆网络默认被 DNS 污染/屏蔽（本机带代理 `curl` 返回 200 容易造成误判）；Netlify 的 `*.netlify.app` 通常可在大陆手机与微信直接打开。
3. **Netlify 2026+ 新团队默认私有陷阱**：2026 年 7 月 28 日之后创建的 Netlify 团队默认将新项目设为 Private（`requiresSSOTeamLogin: true`），部署成功后访客直接访问会返回 `HTTP 401 Login Redirect`，必须显式调用 MCP `update-visitor-access-controls` 切为 Public 并复测 `HTTP 200`。

### 拟写入完整内容（`~/.gemini/config/skills/wechat-static-html-hosting/SKILL.md`）

````markdown
---
name: wechat-static-html-hosting
description: >-
  Host and verify interactive static HTML pages for sharing via WeChat, iOS mobile
  browsers, and Mainland China networks. Use when deploying standalone HTML tools/quizzes
  to Netlify or Cloudflare, troubleshooting non-interactive HTML attachments in iOS WeChat,
  or fixing Netlify 401 login redirects and Mainland China reachability issues.
---

# Static HTML Hosting for WeChat, iOS & Mainland China

## 1. Sharing Interactive HTML to iPhone / WeChat
- **Never assume a `.html` attachment works in iOS WeChat**: WeChat and iOS Files open local `.html` files in QuickLook, which completely disables `<script>` execution (static CSS renders, but dynamic UI and buttons fail silently).
- **Recommended delivery paths**:
  1. **HTTPS static hosting** (best for mobile/WeChat 1-tap interactive opening).
  2. **Desktop browser** (Mac/Windows Chrome/Safari/Edge opening the local `.html` file directly for zero-upload offline privacy).
  3. **iOS local fallback**: Open via a JS-capable iOS file viewer (e.g., Documents by Readdle, HTML Viewer Q) using WeChat `...` → "Open with Other App".

## 2. Mainland China Reachability: Choose Netlify over `*.workers.dev`
- When no custom domain is attached and visitors need **direct Mainland China access without a VPN/proxy**:
  - **Prefer Netlify (`*.netlify.app`)** over Cloudflare `*.workers.dev`.
  - **Avoid assuming local `curl 200` proves Mainland access**: a developer Mac running a proxy can reach `*.workers.dev` even when Mainland mobile networks receive poisoned DNS (non-Cloudflare IPs). Always warn the user if using `*.workers.dev` without a custom domain.

## 3. Netlify MCP Direct Static Deploy Runbook
When the `netlify_netlify` MCP server is available:
1. **Clean deploy directory**: Copy only public static outputs (`index.html`, assets) into a dedicated `dist/` folder with a minimal `dist/netlify.toml`:
   ```toml
   [build]
     publish = "."
   ```
2. **Git hygiene**: Add `.netlify` to `.gitignore` whenever creating or linking a site.
3. **Check existing projects first**: Call `netlify-project-services-reader` (`get-projects`) and `netlify-open-deployments` before creating a duplicate site; reuse/rename an unused empty project via `update-project-name` when appropriate.
4. **Deploy via MCP helper**: Call `netlify-deploy-services-updater` (`deploy-site`), then execute its returned `npx -y @netlify/mcp@latest --site-id ...` command inside `dist/`. Never echo or log the encrypted `--proxy-path` URL in user-facing output.
5. **Mandatory Public Visibility Check (2026+ Private-by-Default Trap)**:
   - Teams created on/after July 28, 2026 default new Netlify projects to `requiresSSOTeamLogin: true` (`HTTP 401 Login Redirect`).
   - Immediately test the live HTTPS URL without cookies (`curl -sS -o /tmp/check.html -w "HTTP=%{http_code} SIZE=%{size_download}\n" "https://<site>.netlify.app/"`).
   - If `HTTP=401` and the site is meant to be public, call `netlify-project-services-updater` (`update-visitor-access-controls` with `appliesTo: "all-projects"`, `requirePassword: false`, `requireSSOTeamLogin: false`), then re-verify `HTTP=200` and exact HTML `<title>` / byte size.

## 4. Cloudflare `cf` CLI Notes (Non-CN or Custom Domain)
- `cf pages deploy` does not support legacy Pages in `cf` v1; use `cf deploy ./dist` (Workers Static Assets).
- When automating the first-time `workers.dev` subdomain prompt in a PTY, set a realistic terminal window size (`TIOCSWINSZ`, e.g., `120x40`) and send `\r` (CR), not `\n` (LF).
- Allow 20–90 seconds after registering a brand-new `workers.dev` subdomain for Universal SSL certificate issuance before verifying `https://`.
````

---

## 三、提案 2：新建全局技能 `interactive-quiz-webapp`

### 根因与关键转折点
1. **源题库无损提取**：未登录浏览器爬取 100 轮 Gemini 分享链接不仅耗时且 Canvas 源码受登录墙拦截，而 Gemini 自导 `.md` 摘要会严重截断和错编章节；对用户导出的 `.docx` 源码文件，用 Python `zipfile` + `xml.etree.ElementTree` 抽文本再用 Node.js `vm.runInNewContext` 解析 JS 题库数组，可实现 100% 零损耗提取（含所有表格与 SVG）。
2. **乱序零错位与逐项排错架构**：把每个选项的对错解析直接绑定在选项对象内部（`{ text, isCorrect, rationale }`），彻底禁止在解析正文硬编码 `"选项 A/B/C/D"`，保证选项随机打乱后绝不串位。
3. **离线健壮性与视觉实测**：杜绝外网 CDN 依赖；给内嵌暗色字 SVG 加固定浅色画布保证深色模式清晰可读；对用户上传的个人/表情包图片做 EXIF 方向校正、640px 等比压缩 Base64 内嵌，并设 `min-height: 200px` 防止小尺寸表情包缩成噪点；通过 Node 蒙特卡洛概率测试 + Headless Chrome 截图核验（本次直接揪出决策树 SVG 某分支的图意偏差和动画半透明截帧问题）。

### 拟写入完整内容（`~/.gemini/config/skills/interactive-quiz-webapp/SKILL.md`）

````markdown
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
````

---

## 四、请你确认

请审阅上述提案并告知你的决定：
1. **两项技能全部采纳**（同时创建 `wechat-static-html-hosting` 和 `interactive-quiz-webapp`）
2. **只采纳其中一项**（告诉我保留哪一个）
3. **需要调整内容或范围**（例如增删条款、修改触发条件或放进项目目录而非全局目录）
