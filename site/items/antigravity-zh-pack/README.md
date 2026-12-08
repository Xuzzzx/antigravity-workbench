# Antigravity 全中文汉化包

基于已安装的「船板 Antigravity 主题补丁」（`~/.gemini/antigravity/theme-patch`）的 `user/` 改装层构建，**不改动客户端本体**，升级补丁也不会被覆盖。

## 汉化策略

| 类别 | 处理方式 | 示例 |
| :--- | :--- | :--- |
| 普通界面文案 | 全部中文 | Agent → 智能体，Artifact → 工件，Worktree → 工作树，Token → 词元，Hooks → 钩子，IDE → 集成开发环境 |
| **模型名** | **保持英文原样**（运行时自动识别并锁定） | `Gemini 3.8 Flash (Medium)`、`Claude Opus 5.5 (Thinking)` |
| 商标 / 产品名 | 保留（有官方中文名的用官方名） | Google、GitHub、Antigravity；Google Drive → Google 云端硬盘 |
| 通用技术缩写、命令、路径 | 保留 | MCP、JSON、Git、`/browser`、`@all`、`~/.gemini/...` |

`glossary.json` 里的 `keep` / `replace` 两个列表决定了这套策略，改完重新构建即可。

## 文件结构

```text
antigravity-zh-pack/
├── glossary.json     # 术语表：自动把核心词典中残留的英文术语改成中文
├── manual.json       # 人工精修词条（优先级最高）
├── supplement.json   # 补充词条：核心词典里没有的新文案
├── src/custom.js     # 运行时钩子：模型名保护 + 漏译收集器
├── build.mjs         # 构建 / 安装
├── harvest.mjs       # 从运行中的窗口收集漏译文案 → todo.json
└── dist/             # 构建产物（i18n.override.json、custom.js、residual-english.json）
```

## 常用命令

```bash
node build.mjs             # 只构建，同时报告仍含英文的词条
node build.mjs --install   # 构建并安装到 theme-patch/user/（2.5 秒热生效，自动备份旧文件）
node harvest.mjs           # 收集界面上仍是英文的文案到 todo.json
```

## 持续补全流程

1. 正常使用 Antigravity，多打开几个页面（设置、插件、自动化、蜂群等），`custom.js` 会在后台记录仍是英文的文案。
2. 运行 `node harvest.mjs`，生成 `todo.json`。
3. 把译文填进 `supplement.json`（也可以直接让 Agent 帮你翻译），然后运行 `node build.mjs --install`。

在开发者控制台里也能直接看：`agZhMissing()` 查看已收集的文案，`agZhMissing.clear()` 清空。

## 模型名保护原理

`custom.js` 用正则识别「刚好是一个模型名」的元素：模型系列名 + 版本 / 变体 + 可选的括号后缀。识别到后给元素加上 `data-agy-keep` 属性。这个选择器已经写入 `user/config.json` 的 `selectors.excludeI18n`，核心汉化引擎会跳过这些元素，并把它们还原成英文原名。像「Gemini Models → Gemini 模型」「… Weekly Limit → … 每周限额」这类说明性文字不受影响，照常翻译。
