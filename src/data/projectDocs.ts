import readmeRaw from '../../ThreefriendsREADME.md?raw';
import skillRaw from '../../SKILL.md?raw';
import catcatRaw from '../../characters/catcat.md?raw';
import jinlianRaw from '../../characters/jinlian.md?raw';
import tinglinRaw from '../../characters/tinglin.md?raw';
import xuemoRaw from '../../characters/xuemo.md?raw';
import xiaxiangRaw from '../../characters/xiaxiang.md?raw';
import fireflyRaw from '../../characters/firefly.md?raw';
import yangqiRaw from '../../characters/yangqi.md?raw';
import akadoRaw from '../../characters/akado.md?raw';
import winxRaw from '../../characters/winx.md?raw';
import pupupuRaw from '../../characters/pupupu.md?raw';
import buxiangzaoqiRaw from '../../characters/buxiangzaoqi.md?raw';
import bdcsRaw from '../../characters/bdcs.md?raw';
import furryRaw from '../../characters/furry.md?raw';
import xiaohaiRaw from '../../characters/xiaohai.md?raw';
import yukkiRaw from '../../characters/yukki.md?raw';
import xinRaw from '../../characters/xin.md?raw';
import yixiangRaw from '../../characters/yixiang.md?raw';
import othersCouplesRaw from '../../characters/others-couples.md?raw';
import interactionsRaw from '../../relationships/interactions.md?raw';
import languagePatternsRaw from '../../references/language-patterns.md?raw';
import dialogueExamplesRaw from '../../references/dialogue-examples.md?raw';
import characterContrastRaw from '../../references/character-contrast.md?raw';
import uncertaintyRaw from '../../references/uncertainty-and-fiction.md?raw';
import characterPsychologyRaw from '../../references/character-psychology.md?raw';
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
    summary: '全库结构说明、18 份人物档案总目、访问口令 pjsk 记录与全站同步说明。',
    category: 'core',
    content: readmeRaw,
  },
  {
    id: 'skill',
    path: 'SKILL.md',
    title: '《子供集》全员一致性格与去 OOC 创作总控 Skill',
    summary: '基于两份完整群聊导出语料归纳的全员档案路由、“做过/没做过”纠偏铁律与写作流程。',
    category: 'core',
    content: skillRaw,
  },
  {
    id: 'catcat',
    path: 'characters/catcat.md',
    title: '单人档案 · 猫猫',
    summary: '不会骑车、备用机+电话手表、右耳聋半年、取卡针一厘米、4.3元求安徽板面与双模式自称。',
    category: 'characters',
    content: catcatRaw,
  },
  {
    id: 'jinlian',
    path: 'characters/jinlian.md',
    title: '单人档案 · 烬缄',
    summary: '09年12月东北走读生、不喝酒/不吃辣生肉香菜、MC农夫乐事、极短句与不欠人情自尊。',
    category: 'characters',
    content: jinlianRaw,
  },
  {
    id: 'tinglin',
    path: 'characters/tinglin.md',
    title: '单人档案 · 亭林',
    summary: '四川宜宾高三文科生、英语25分、无备用机无电脑（仅唯一自赚主力机）、UID 281304162、空格拆句与原话精析。',
    category: 'characters',
    content: tinglinRaw,
  },
  {
    id: 'xuemo',
    path: 'characters/xuemo.md',
    title: '单人档案 · 血魔（流萤 / 院长）',
    summary: '流萤=血魔=院长本人（初三谈恋爱），手伤最高仅打红25、玩蛋仔不玩MC、中通快递娃娃惊魂。',
    category: 'characters',
    content: xuemoRaw,
  },
  {
    id: 'xiaxiang',
    path: 'characters/xiaxiang.md',
    title: '单人档案 · 遐想（第二人格 own）',
    summary: '彻底清除海外留学误写！实为湖北学生、40元/天生活费、代肝陪玩、红31消失与《温馨小剧情》诈骗刀。',
    category: 'characters',
    content: xiaxiangRaw,
  },
  {
    id: 'firefly',
    path: 'characters/firefly.md',
    title: '单人档案 · firefly（独立成员）',
    summary: '新增补全：与流萤完全不是同一人！喊流萤院长、打PJSK 32–33魔王曲、王者白银、熟悉绵阳。',
    category: 'characters',
    content: fireflyRaw,
  },
  {
    id: 'yangqi',
    path: 'characters/yangqi.md',
    title: '单人档案 · 氧气',
    summary: '唯二备用机+多小号、200度散光、凌晨喝油胃疼、在真实群里提取猫猫.skill并吐槽Gemini。',
    category: 'characters',
    content: yangqiRaw,
  },
  {
    id: 'akado',
    path: 'characters/akado.md',
    title: '单人档案 · akado赤毒',
    summary: '做FF四小只拼豆、Lofter明前折枯茶写虐文、骑行15公里、600天深交绝交与MC和平建房。',
    category: 'characters',
    content: akadoRaw,
  },
  {
    id: 'winx',
    path: 'characters/winx.md',
    title: '单人档案 · 调色盘winx / 故事书',
    summary: '同源合并：被收平板、秋假补课写政治、看孤独摇滚/母鸡卡莫提斯/梦限大、劝血魔写点阳的。',
    category: 'characters',
    content: winxRaw,
  },
  {
    id: 'pupupu',
    path: 'characters/pupupu.md',
    title: '单人档案 · 噗噗噗（仅旁白提及 · 非不想早起）',
    summary: '澄清与不想早起并非同一人：导出聊天记录中无噗噗噗本人发言，仅存伴侣魅魔与早期待班设定。',
    category: 'characters',
    content: pupupuRaw,
  },
  {
    id: 'buxiangzaoqi',
    path: 'characters/buxiangzaoqi.md',
    title: '单人档案 · 不想早起（67 条发言大学生）',
    summary: '大一微积分66分、1.18放寒假、泥电银杏、《劝学》千字检讨、十一点醒与吐槽《温馨小剧情》薯条盒。',
    category: 'characters',
    content: buxiangzaoqiRaw,
  },
  {
    id: 'bdcs',
    path: 'characters/bdcs.md',
    title: '单人档案 · BDCS',
    summary: '11年9月生、国旗护卫队200元四年老衣、红30紫27彩28、绿色贝斯女子与看过网上心理医生。',
    category: 'characters',
    content: bdcsRaw,
  },
  {
    id: 'furry',
    path: 'characters/furry.md',
    title: '单人档案 · 当一次福瑞控吧',
    summary: '初二二老、用妈淘汰旧手机与妈QQ、英语32分、爱画小动物与四小只贺图、冬校服像冰墩墩。',
    category: 'characters',
    content: furryRaw,
  },
  {
    id: 'xiaohai',
    path: 'characters/xiaohai.md',
    title: '单人档案 · 神秘低龄小孩（大粪缠绕）',
    summary: '小学生、杯子狗与三丽鸥、25度散光、72分卷子、星野一歌帅气、为骨折老师哭三次、玩MC。',
    category: 'characters',
    content: xiaohaiRaw,
  },
  {
    id: 'yukki',
    path: 'characters/yukki.md',
    title: '单人档案 · yukki的bass',
    summary: '修正为阳光阴角：高二情绪不稳被心理约谈、两点睡六点起背《过秦论》、全群最温柔叮嘱者。',
    category: 'characters',
    content: yukkiRaw,
  },
  {
    id: 'xin',
    path: 'characters/xin.md',
    title: '单人档案 · 忻（新增成员）',
    summary: 'Mio推、重拾画笔、日服三彩全歪MMJ、假小子XP、平板魔法医生与yoyo、早起爬楼遗憾安慰。',
    category: 'characters',
    content: xinRaw,
  },
  {
    id: 'yixiang',
    path: 'characters/yixiang.md',
    title: '单人档案 · 我是小姐姐臆响（新增成员）',
    summary: '最后入群的LV28吐槽役、爱丽丝德罗斯推、常被混成遐想、痛斥地狱刀子“你们良心呢”。',
    category: 'characters',
    content: yixiangRaw,
  },
  {
    id: 'others-couples',
    path: 'characters/others-couples.md',
    title: '群内补充人物与情侣档案（祈、依劲×满天星、菡菡×烩面等）',
    summary: '保留既有管理祈，并补充记录依劲&满天星、菡菡&烩面、魅魔、For Seies、直到响奏那未命名曲.。',
    category: 'characters',
    content: othersCouplesRaw,
  },
  {
    id: 'interactions',
    path: 'relationships/interactions.md',
    title: '铁三角及全群多线互动动力学',
    summary: '铁三角双人轴线 + 血魔/firefly区分、遐想/臆响、akado拼豆与三组现充小情侣吃瓜线。',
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
    title: '角色对照表与防混淆十大雷区',
    summary: '区分三人发声方式与流萤/firefly、祈/忻、猫骑车/遐想地点等十类易错混淆雷区。',
    category: 'references',
    content: characterContrastRaw,
  },
  {
    id: 'uncertainty',
    path: 'references/uncertainty-and-fiction.md',
    title: '实证纠偏、边界清单与世界观规约',
    summary: '推翻旧误区清单、新增成员确认与《子供集》既定半年线上规则。',
    category: 'references',
    content: uncertaintyRaw,
  },
  {
    id: 'character-psychology',
    path: 'references/character-psychology.md',
    title: '全员心理机制与防线剖析（零乱编实证版）',
    summary: '分“原话证实 / 合理防御推演 / 语料留白边界”三层逐一解析全 19 组群友心理状态，不贴临床诊断，不妄编。',
    category: 'references',
    content: characterPsychologyRaw,
  },
  {
    id: 'revision-report',
    path: 'analysis/revision-report.md',
    title: '完整群聊核验、全站纠偏与新增报告',
    summary: '5,862 行完整群聊记录核查成果、前二十篇纠偏汇总与第21/22篇长篇规划。',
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
    title: '《长篇贰拾》湖北本地纠偏修订稿',
    summary: '清除海外时差误设，改为湖北学生日常、代肝陪玩与旧录音私聊的修订版原文。',
    category: 'novels',
    content: novel2RevisedRaw,
  },
  {
    id: 'novel-2-expanded',
    path: 'novels/novel-2-expanded.md',
    title: '《长篇贰拾》湖北本地纠偏扩写定稿',
    summary: '融合湖北高三代肝日常、winx冷幽默拌蒜泥解毒、akado石室与七秒录音的扩写定稿。',
    category: 'novels',
    content: novel2ExpandedRaw,
  },
];
