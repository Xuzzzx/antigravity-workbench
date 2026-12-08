# IS6335 个人项目报告：提交前审阅意见

**审阅对象：** IS6335_Individual_Project_Report_Final.pdf（12 页）
**对照依据：** Individual Project Report – Suggested Template
**审阅日期：** 2026-11-29

读完了全部 12 页（文字、6 张图、Table 1–3 和 Appendix A），逐条对照了课程模板，并抽查了大部分数字。模板要求的 6 个部分都有，页数（12/15）也在范围内。Table 3 和正文里的百分比都重新算过，没发现错误；PM2.5 和 O₃ 的热力图读数与正文一致；2025 年的 AQO 标准值和生效日期（2025 年 4 月 11 日）也查证无误。

数据和分析逻辑本身没问题，但提交前还有几处要改，主要是图 4、图 6 的显示问题，参考文献格式，以及正文里残留的修订过程用语。

---

## 一、提交前必须修改

### 1. 图 4 图注的符号错位（p.7）

现在显示成“95th- ◇ ◆ percentile ( ) and 99th-percentile ( )”，两个菱形符号跑到括号外面去了，像是排版出错。

- 改成“95th percentile (◇) and 99th percentile (◆)”。
- 如果字体显示不了这两个符号，直接写成“open/filled diamonds”。

### 2. 参考文献

- **顺序不对：** EPD (2026e) 和 HKSAR (2025) 被放在 WHO 后面，没有按字母顺序。应把 EPD 2026e 移到 2026d 之后，HKSAR 放到 Hong Kong Observatory 前后。
- **链接缺失：** PDF 里没有任何可点击的超链接。HKO 条目里的“temperature dataset | rainfall dataset | humidity dataset | wind dataset”只是普通文字。EPD 2026d、HKO 2026 和 REO 2023 三条都没有 URL，需要补上完整网址。
- **列了但正文没引用：** EPD 2025（AQO 网页）、EPD 2026b/c/d、HKO 2026、REO 2023 在正文中都没有引用，WHO 2021 也只是在句子里提了一下。
  - 建议在 Table 1 加一列 Source（如 EPD, 2026b）。
  - 引言里的 WHO 改成 (WHO, 2021)。
  - Table 3 和图 1 的 AQO 阈值可以引 (EPD, 2025)。
- **日期对不上：** 第 2 节说有两份 ozone 数据是 29 November 下载的，但 EPD 2026b 只写了“downloaded 6 November 2026”，应该把两个日期都写上。HKSAR (2025) 条目还缺 accessed 日期。
- **缩写：** 正文第一次出现 EPD 时没有写全称。可以在引言里写一次全称，或在文献条目中写成“Environmental Protection Department [EPD]”。

### 3. 正文里残留了修订过程的说法

有几句话老师看了会不明白在说什么，也会让人觉得报告没写完：

| 位置 | 原文 |
|---|---|
| p.1 摘要 | “**Reanalysis** of daily observations…” |
| p.2 | “were **supplied** on 29 November” |
| p.2 | “verified against the **supplied** raw records” |
| p.2 | “The **supplied original** AQHI script omitted this conversion…the revised pipeline corrects both” |
| p.2 | “**Reanalysis** reproduces the original…counts” |
| p.7 | “Exact pollutant-by-type valid sample sizes are **not reported in the available summary**.”（应补上 n，或直接删掉） |
| p.9 | “Panel B **replaces the original** event-composition denominator…” |
| p.10 | “The **reanalysis exactly reproduces the original** all-network counts.” |

**处理办法：** 直接写最终用的方法和结果，不提“原来是什么、后来改了什么”。

### 4. 图 6 的编码不完整，和第 3 节的说法也有矛盾（p.9）

- **6A：** 图例里只有 Roadside 那条线，读者看不出柱子代表 general stations。需要加上“General stations: 7 / 8–10 / 10+”。
- **6C：** 灰色（general）和紫红色（roadside）两种颜色没有图例，而第 3 节专门提到了这组颜色。
- **6B：** 用的是 matplotlib 默认的蓝、橙、绿。这里的橙色和 O₃、AQHI 7 用的颜色撞了，和第 3 节说的“colours follow task semantics”不符。x 轴建议改成 Jan–Dec。
- **6A 颜色说法可能不对：** 第 3 节说“retains official EPD AQHI warning hues (orange, red, maroon)”。查到的官方配色是 High（7）= 红、Very High（8–10）= 棕、Serious（10+）= 黑，和图中“7 橙、8–10 红、10+ 深红”不一致。建议核实一下：要么改颜色，要么把措辞改成“EPD-inspired warm hues”。
- **样式不统一：** 图 6 没有像图 1–5 那样加粗体标题，分辨率也明显偏低（约 220 dpi，其他图在 400 dpi 以上）。Panel B 的标题紧贴着 Panel A 的 x 轴刻度。

---

## 二、强烈建议修改（关系到评分标准）

### 5. 第 5 节偏短，“recommendations 要有依据”这一点不够明显

评分标准第 5 条强调建议要具体、有依据、可执行。现在 4 条建议加起来只有几行，也没有指回对应的图。建议每条按“发现 → 对象 → 行动 → 依据（Fig. X）”来写。例如：

- “advisory readiness beyond autumn”对应 Fig 2 和 Fig 6B 中 3–4 月上升的结果。
- Tuen Mun 的建议对应 Fig 6C，以及 Fig 3 中最高的 PM2.5（19）。

另外，模板要求单独讨论 implications，现在的 Synthesis 一段只是在总结结果。页数还有 3 页余量，p.5、6、7、9 下方也有大片空白，可以利用起来。

### 6. 引言没写谁会从分析中受益

模板第 1 节明确要求说明“who may benefit”。在 RQ 前面加一句，点明 EPD、交通署、学校和雇主、公众即可，正好和第 5 节的建议对应上。

### 7. 图 3 的站点标签太小（p.6）

地图上的站点名和数值印出来大约只有 3pt，Urban Core 小图里 Tseung Kwan O 的标签还压在引线上。当前页下方空着约三分之一，建议把图放大，或者调大标签字号。

---

## 三、可选润色

- **摘要数字太多：** 大约 20 个数字，还有“full-window peak-season”这类术语，读起来吃力。建议只保留 4–5 个关键结果。
- **小标题没编号：** “Daily concentration distributions…”（p.7）和“Short-term exceedances…”（p.10）建议编号为 4.3 (cont.)，或者 4.3.2 和 4.5.2。
- **年份范围措辞：** p.4 的“After 2022…PM2.5 (14.27–15.45)”中，14.27 就是 2022 年的值，应改为“From 2022”。
- **舍入差异：** 道路站 NO₂ 98.7 → 64.0，按这两个数算是 −35.2%，正文写的是 −35.1%（可能是用未四舍五入的数据算的），可以统一一下。
- **两种“干燥”定义：** 第 3 节说 60.0% 的天数无雨，第 4.4 节又说 dry days（< 1 mm）占 70.8%。两个定义不同，建议加半句说明，避免读者以为数据矛盾。
- **PDF 附件：** PDF 里嵌了 6 个附件（recalculate.py 和几个 CSV）。有些提交系统（比如 Turnitin）会去掉附件，所以 Appendix A 里“The PDF attachments contain…”这句最好另附文件或改写。

---

## 四、已核对、无需修改的部分

- 图 1 的各项变化率（−64.8% / −41.6% / −35.4% / −26.9% / +32.0%），以及指数终点值 35、58、65、73、132
- Table 3 中全部 20 个比例，O₃ 相对下降 31.9%
- 图 2 中 2 月、8 月、9 月、10 月的期间均值，O₃ 月均 ≥50 的个数 20/60 和 36/60（按图上数字数出来吻合）
- 图 3 和图 5 中的数值与正文一致，Cool + Warm = 3,993
- 图 6 Panel B/C 的读数与正文一致，Appendix A1 的 +24.1%
- 2025 年 AQO 阈值与允许超标次数（PM2.5 37.5/18、PM10 75/9、NO₂ 120/9、O₃ 160/9、peak-season O₃ 100）
- 文中没有超出数据支持的因果表述，这一点符合评分标准第 4 条

---

## 建议的修改顺序

1. 先改第一部分的 1–4 条，都是半小时内能搞定的硬伤。
2. 有时间的话再补第 5 节和引言的受益对象（第 5、6 条），然后放大图 3（第 7 条）。
3. 最后做第三部分的可选润色。
