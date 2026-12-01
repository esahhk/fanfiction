import readmeRaw from '../../ThreefriendsREADME.md?raw';
import skillRaw from '../../SKILL.md?raw';
import catcatRaw from '../../characters/catcat.md?raw';
import jinlianRaw from '../../characters/jinlian.md?raw';
import tinglinRaw from '../../characters/tinglin.md?raw';
import interactionsRaw from '../../relationships/interactions.md?raw';
import languagePatternsRaw from '../../references/language-patterns.md?raw';
import dialogueExamplesRaw from '../../references/dialogue-examples.md?raw';
import characterContrastRaw from '../../references/character-contrast.md?raw';
import uncertaintyRaw from '../../references/uncertainty-and-fiction.md?raw';
import revisionReportRaw from '../../analysis/revision-report.md?raw';
import novel1RevisedRaw from '../../novels/novel-1-revised.md?raw';
import novel1ExpandedRaw from '../../novels/novel-1-expanded.md?raw';
import novel2RevisedRaw from '../../novels/novel-2-revised.md?raw';
import novel2ExpandedRaw from '../../novels/novel-2-expanded.md?raw';
import type { VaultDocMeta } from '../utils/docsVaultLogic';

export const PROJECT_VAULT_DOCS: VaultDocMeta[] = [
  {
    id: 'readme',
    path: 'ThreefriendsREADME.md',
    title: '项目总说明与目录索引（README）',
    summary: '全库结构说明、快速上手路线、访问口令记录与前端同步说明。',
    category: 'core',
    content: readmeRaw,
  },
  {
    id: 'skill',
    path: 'SKILL.md',
    title: '三人组同人创作与去 OOC Skill',
    summary: '基于四千余行真实聊天语料归纳的六条写作铁律与三种修订工作流。',
    category: 'core',
    content: skillRaw,
  },
  {
    id: 'catcat',
    path: 'characters/catcat.md',
    title: '单人档案 · 猫猫',
    summary: '高频碎句、直白承接、撒娇避重与冷静兜底之间的反差记录。',
    category: 'characters',
    content: catcatRaw,
  },
  {
    id: 'jinlian',
    path: 'characters/jinlian.md',
    title: '单人档案 · 烬缄',
    summary: '短句简答、自称话痨、务实护短与动情瞬间的不适应感。',
    category: 'characters',
    content: jinlianRaw,
  },
  {
    id: 'tinglin',
    path: 'characters/tinglin.md',
    title: '单人档案 · 亭林',
    summary: '语速跨度、空格回车拆句、理性自剖与情绪接不住的真实卡壳。',
    category: 'characters',
    content: tinglinRaw,
  },
  {
    id: 'interactions',
    path: 'relationships/interactions.md',
    title: '三人关系动力学与互动分工',
    summary: '三组双人关系线与三人“铁三角”同场时的不对称接话结构。',
    category: 'characters',
    content: interactionsRaw,
  },
  {
    id: 'language-patterns',
    path: 'references/language-patterns.md',
    title: '语言统计与标点习惯拆解',
    summary: '句长分布、换行停顿、语气词、颜文字及情绪急转弯规律。',
    category: 'references',
    content: languagePatternsRaw,
  },
  {
    id: 'dialogue-examples',
    path: 'references/dialogue-examples.md',
    title: '分情境真实语料切片库',
    summary: '日常插科打诨、设定讨论与深夜情绪对话的一手语料参照。',
    category: 'references',
    content: dialogueExamplesRaw,
  },
  {
    id: 'character-contrast',
    path: 'references/character-contrast.md',
    title: '三人对照表与高频 OOC 雷区',
    summary: '区分三人发声方式与六个最容易写偏的模板化错误。',
    category: 'references',
    content: characterContrastRaw,
  },
  {
    id: 'uncertainty',
    path: 'references/uncertainty-and-fiction.md',
    title: '事实 / 推断 / 设定边界清单',
    summary: '明确区隔真实语料实证、《子供集》已有世界观与可选虚构。',
    category: 'references',
    content: uncertaintyRaw,
  },
  {
    id: 'revision-report',
    path: 'analysis/revision-report.md',
    title: '多阶段复查与修订报告',
    summary: '关于真实语料分析、早年 OOC 对话修正及长篇扩写的完整记录。',
    category: 'novels',
    content: revisionReportRaw,
  },
  {
    id: 'novel-1-revised',
    path: 'novels/novel-1-revised.md',
    title: '《长篇拾玖》去 OOC 修订稿',
    summary: '重写三人连麦、对白拆句与阴暗夜晚落回日常的修订版原文。',
    category: 'novels',
    content: novel1RevisedRaw,
  },
  {
    id: 'novel-1-expanded',
    path: 'novels/novel-1-expanded.md',
    title: '《长篇拾玖》深度扩写定稿',
    summary: '补入设定打磨、各自设备限制与清晨收尾的七千字定稿原文。',
    category: 'novels',
    content: novel1ExpandedRaw,
  },
  {
    id: 'novel-2-revised',
    path: 'novels/novel-2-revised.md',
    title: '《长篇贰拾》去 OOC 修订稿',
    summary: '八小时海外时差、旧录音与未寄信封线修订版原文。',
    category: 'novels',
    content: novel2RevisedRaw,
  },
  {
    id: 'novel-2-expanded',
    path: 'novels/novel-2-expanded.md',
    title: '《长篇贰拾》深度扩写定稿',
    summary: '补足跨年群聊冷场打捞、三线交叉与手写笔记细节的定稿原文。',
    category: 'novels',
    content: novel2ExpandedRaw,
  },
];
