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
