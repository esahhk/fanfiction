# 猫猫 · 烬缄 · 亭林 人物资料库与《子供集》同人创作指南

本项目以两位群友导出并脱敏整理后的真实 QQ 聊天记录（`public/assets/aistudio/talk_clean_b65bcdaf.txt` 共 1,963 行、`public/assets/aistudio/talk1_clean_15c8331a.txt` 共 2,245 行，合计 4,208 行文本）为第一手语料基准，系统梳理 **猫猫、烬缄、亭林** 三人的真实表达习惯、矛盾性格与互动模式，并配套构建可供 AI 与作者直接调用的创作 Skill 及《子供集》长篇修订扩写工程。

## 目录结构说明

```
.
├── SKILL.md                          # 核心写作与去 OOC 行为规范（AI 首读入口）
├── ThreefriendsREADME.md             # 本项目说明与阶段成果总索引
├── characters/                       # 单人深度档案（严格分人研究，拒绝刻板标签）
│   ├── catcat.md                     # 猫猫档案
│   ├── jinlian.md                    # 烬缄档案
│   └── tinglin.md                    # 亭林档案
├── relationships/
│   └── interactions.md               # 三组双人关系 + 三人“铁三角”同场动力学
├── references/                       # 高颗粒度语言、样本、对比与可信度参考
│   ├── language-patterns.md          # 句长统计、标点、语气词与表达习惯拆解
│   ├── dialogue-examples.md          # 分情境真实语料切片库（带语境标注）
│   ├── character-contrast.md         # 三人差异对照表与常见 OOC 错位清单
│   └── uncertainty-and-fiction.md    # 事实 / 推断 / 架空设定三层边界与存疑清单
├── analysis/
│   └── revision-report.md            # 第一至五阶段复查、OOC 纠正与扩写详细报告
└── novels/                           # 目标修订与扩写完整正文
    ├── novel-1-revised.md            # 《长篇拾玖》去 OOC 修订完整版
    ├── novel-1-expanded.md           # 《长篇拾玖》深度扩写完整版
    ├── novel-2-revised.md            # 《长篇贰拾》去 OOC 修订完整版
    └── novel-2-expanded.md           # 《长篇贰拾》深度扩写完整版
```

## 快速上手（给其他 AI 或作者）

1. 先完整阅读 [`SKILL.md`](SKILL.md) 确立原则，特别注意**实证事实**与**既有小说世界观**的边界。
2. 按需查阅 `characters/` 下三份单人档案，确保三人说话长度、标点、情绪转弯速度各自独立。
3. 写双人戏或三人同场戏前，务必对照 [`relationships/interactions.md`](relationships/interactions.md) 与 [`references/character-contrast.md`](references/character-contrast.md) 核验谁起头、谁接茬、谁打断、谁沉默。
4. 若要核对《长篇拾玖》《长篇贰拾》（以及附带复查的《长篇壹》早期OOC片段）具体修改逻辑，可直接阅读 [`analysis/revision-report.md`](analysis/revision-report.md)。

## 站内阅读入口与访问口令

- 网页主页面（封面）下方已设置 **「项目资料与 Skill 库」** 入口（访问路径：`/?page=vault`）。
- 进入资料库需要输入明文口令：**`pjsk`**（仅用于区分阅读室与底层写作档案，不做额外加密限制）。
- 本文件 `ThreefriendsREADME.md` 以及 `SKILL.md`、人物档案、关系文档、语言参考、修订报告和完整扩写文稿，均已全部收录于该入口内供在线查阅。

## 同步说明

`novels/novel-1-expanded.md`（《长篇拾玖》）与 `novels/novel-2-expanded.md`（《长篇贰拾》）的修订扩写成果已同步回填至前端阅读器数据模块 `src/data/kodomoshu/stories19to20.ts`，并对 `src/data/kodomoshu/stories1to4.ts` 中被真实聊天气泡直接点出过 OOC 的经典片段一并完成了口吻修正。
