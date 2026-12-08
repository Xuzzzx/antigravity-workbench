# FinSight Workbench — 财报文本情绪与财务健康诊断台

结合 **商业人工智能 (NLP)** 与 **公司财务分析** 的交互式研究工作台：
- **中英双语金融词典情绪引擎**：识别积极动能、对冲/不确定性措辞（Hedging）与风险红旗信号（Red Flags），并在原文中高亮可解释标注。
- **财务健康度五维评估 & 杜邦分析 (DuPont ROE)**：从盈利能力、成长动能、现金质量、偿债安全、营运效率评估企业基本面。
- **言行背离检测 (Tone–Fundamental Divergence)**：交叉比对管理层文本语调与客观财务基本面，识别“乐观画饼”或“过度保守”信号。

## 本地运行
```bash
python3 -m http.server 8765
```
然后在浏览器打开 `http://localhost:8765`。

## 运行单元测试
```bash
node --test tests/analyzer.test.mjs
```
