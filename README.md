# Antigravity Workbench

个人 Antigravity 数字产出工作台：集中归档并站内运行所有原创交互应用、SEC 案例报告、数据分析报告、课程备考资料、创意 SVG 动画、自研 Skills 与工具词表。

## 日常更新与发布流程

当你后续在 Antigravity（`~/.gemini/antigravity/scratch`、`brain` 或 `~/.gemini/config/skills`）中产出了新项目或更新了现有文件时，只需 3 步即可同步并重新部署上线：

```bash
cd /Users/xuzx/.gemini/antigravity/scratch/antigravity-workbench

# 1. 同步本地最新产出并自动巡检链接、体积与脱敏状态
npm run check

# 2. （可选）本地预览确认效果 -> http://127.0.0.1:4173
npm run dev

# 3. 推送到 GitHub，自动触发 GitHub Pages 部署
git add . && git commit -m "chore: sync latest Antigravity outputs" && git push
```

## 新增项目收录方式

运行 `npm run sync` 时，脚本会自动检测 `~/.gemini/antigravity/scratch` 中尚未登记的新目录并在终端列出。将该项目的条目添加到 `workbench.config.json` 的 `items` 数组中，再次运行 `npm run check` 即可上线展示。

## 隐私与安全说明

- 全站主入口与同步的 HTML 副本均包含 `<meta name="robots" content="noindex, nofollow">`，且根目录提供 `robots.txt` 阻止搜索引擎抓录。
- `workbench.config.json` 中的 `privacy.redactStudentIdInHtml` 默认开启，会自动对公开副本 HTML 中的显式学号字段脱敏（绝不修改本地源文件）。
