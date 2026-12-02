import { ArrowLeft, Compass, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface AkadoMcPageProps {
  isNightTheme: boolean;
  onBackToPortal: () => void;
  onOpenStory: () => void;
}

interface SectBuilding {
  id: string;
  name: string;
  builder: string;
  coords: string;
  materials: string;
  summary: string;
  anecdote: string;
}

interface MemberCultivationCard {
  name: string;
  realm: string;
  spiritRoot: string;
  specialty: string;
}

const SECT_BUILDINGS: SectBuilding[] = [
  {
    id: 'greenhouse',
    name: '灵泉玻璃花房（主殿侧院）',
    builder: 'akado赤毒 监工 · 烬缄 调过屋檐木色',
    coords: 'X: 167 / Y: 72 / Z: -67',
    materials: '云杉木梁 · 浅青染色玻璃 · 海晶灯灵脉渠 · 杜鹃花丛',
    summary:
      '赤毒进修仙模组第一天盖的压根不是藏经阁，而是先把原本和平创造模式的玻璃花房按修仙材质翻修了一遍——屋顶照旧是深色云杉楼梯，底下顺手挖了条引灵泉的蓝冰水渠，号称“筑基前先得住得亮堂”。',
    anecdote:
      '那天她半夜拉着刚关麦的烬缄上线挑灵灯颜色，两人飞在半空把暖黄灯笼换成青铜魂火来回试了六遍，最后还是选了最温吞的暖橙色。',
  },
  {
    id: 'alchemy',
    name: '丹炉果茶肆（半成品歪檐屋）',
    builder: '猫猫 霸占炉口 · yukki的bass 加装吧台',
    coords: 'X: 204 / Y: 68 / Z: -40',
    materials: '平滑玄武岩炉灶 · 去皮樱花木板 · 紫水晶簇 · 展示框木牌',
    summary:
      '模组原本设计成高阶炼丹室的地方，硬是被猫猫改造成了“不准放高浓度药酒、只能煮冰糖雪梨跟灵果茶”的露天小茶摊。炉子里常年咕嘟冒绿光——不是丹火走偏，是大粪缠绕往里面塞了一堆发光浆果。',
    anecdote:
      '血魔有回偷摸想在这里炼一粒“一键自动写完初三数学作业丹”，炸掉两块地板砖，被赤毒罚去门口种了三百棵竹子。',
  },
  {
    id: 'bridge',
    name: '护山渡风木拱桥（自带防迷路灯笼）',
    builder: 'akado赤毒 · 祈 留过两块长椅木牌',
    coords: 'X: 112 / Y: 65 / Z: 19',
    materials: '橡木原木 · 磨制安山岩 · 悬挂铁灯笼 · 白桦木长凳',
    summary:
      '整座山门地势高高低低全靠这条弧度舒展的木桥连着。因为祈平时玩 3D 游戏稍微转久一点就晕方向，赤毒特地把桥面加宽成七格，桥头还摆了一排面向灵河的静坐木椅。',
    anecdote:
      '桥底下挂了一块告示牌，上面是平时被大家喊作“院长”的群主血魔用书与笔写下的：“本宗严禁御剑超速，违者罚替群主代写数学作业十遍。”',
  },
  {
    id: 'swordcourt',
    name: '外门剑坪（67 层台阶摸鱼区）',
    builder: '当一次福瑞控吧 · 噗噗噗 乱放靶子',
    coords: 'X: 67 / Y: 84 / Z: 67',
    materials: '平滑石英砖 · 干草靶 · 砂轮磨剑石 · 旗帜牌坊',
    summary:
      '照理说该拿来练御剑与破境渡劫的宽敞石坪，实际用途是周末全员御剑比赛撞树、大粪缠绕骑着灵宠山羊到处乱跑、以及 bdcs 蹲在第六十七级台阶边默念“今天灵气又吸岔了。悲哀啊。”',
    anecdote:
      '不知道谁强迫症发作把主台阶精准修成了六十七级，结果现在大家进宗门第一件事不是打坐，而是先站第六十七级台阶上截一张图发进群喊“67！”。',
  },
];

const MEMBER_CULTIVATION: MemberCultivationCard[] = [
  { name: 'akado赤毒', realm: '化神期 · 护山大建筑师', spiritRoot: '木土双灵根（只建不杀）', specialty: '和平模式修仙，飞在半空摆琉璃瓦、画 FF 四小只拼豆图纸一摆就是三小时' },
  { name: '血魔（流萤/院长）', realm: '练气八层 · 跑来跑去的催蛋仔群主', spiritRoot: '隐匿火灵根（不打怪不玩MC主线）', specialty: '本人不沉迷 MC、天天催烬缄下蛋仔陪她玩，只偶尔借个村口木牌催稿或九点半谈恋爱下线' },
  { name: '猫猫', realm: '筑基后期 · 音修客卿（持备用机）', spiritRoot: '风雷变异根（嗓门很亮）', specialty: '不会御剑也不骑车（走路溜达进来），拿着备用机唱清唱、四块三板面贴条贴满灶台' },
  { name: '烬缄', realm: '金丹初期 · 《农夫乐事》走读执剑人', spiritRoot: '金水冷灵根（拒辣拒酒拒生肉）', specialty: '顺手把种田养老模组搬进花房后院调屋檐木色，转身蹲灶边没收猫猫可疑果酿' },
  { name: '亭林', realm: '金丹中期 · 高三玉简撰稿人', spiritRoot: '暗冰单灵根（偏爱傲娇）', specialty: '无备用机只凭双 QQ 号切换，拒用 AI 写文，深夜一边防油烟干呕一边飙写《京剧猫》十二宗' },
  { name: '噗噗噗', realm: '代掌门 · 侧面留名执事', spiritRoot: '隐匿灵根（无聊天发言 · 伴侣魅魔）', specialty: '早期代班群主档案人，携伴侣魅魔看守外门靶场，坚决不抢“不想早起”的微积分战绩' },
  { name: '不想早起', realm: '筑基十一点 · 泥电银杏与微积分66分门徒', spiritRoot: '大一土灵根（睡到十一点）', specialty: '手握均分 74.44 下的传奇 66 分与 1.18 零寒假作业宣言，立一块《劝学》千字石碑专拆墓园刀子逻辑' },
  { name: '大粪缠绕（神秘低龄小孩）', realm: '炼气二层 · 杯子狗灵兽园', spiritRoot: '水萌灵根（背三丽鸥书包）', specialty: '真会进来玩 MC 搭白毛杯子小狗和一歌雕像，九点半准时打坐下线睡觉' },
  { name: 'winx/故事书（调色盘winx）', realm: '散修 · 被收平板的乐队观众', spiritRoot: '风系摸鱼根', specialty: '补完政治练习偷溜上来逛两圈，顺口吐槽一句让院长“写点阳的和她们对冲”又遁走' },
  { name: '祈', realm: '筑基中期 · 静夜琴修', spiritRoot: '水月清灵根', specialty: '不喜斗法只爱坐在花房露台听雨声，顺手替大家挂个夜间安静灯笼' },
  { name: 'yukki的bass', realm: '金丹初期 · 高二《过秦论》守夜人', spiritRoot: '雷木共鸣根', specialty: '扛一把入门贝斯单推志步，自己再累也要轻声拦住小孩别乱熬夜发消息' },
  { name: '当一次福瑞控吧', realm: '练气六层 · 画小动物画师', spiritRoot: '冲锋火灵根（卡顿老妈手机）', specialty: '用着妈妈淘汰旧手机挤进房号，一有空就催着记下四小只生日以便提前画贺图' },
  { name: 'bdcs', realm: '筑基一层 · 11年9月国旗护卫队', spiritRoot: '雾灵根（穿200元四年老衣）', specialty: '能打红30紫27彩28也照样熬夜写作业，看见谁沉船先叹一句“悲哀啊。”' },
  { name: '氧气', realm: '多化身散仙（主力+备用机）', spiritRoot: '混沌多态根', specialty: '两台手机挂五六个马甲进来研究“猫猫.skill”，还会问灵鹤喝油会不会胃疼' },
  { name: '遐想（own）', realm: '湖北灵游客卿 · 代肝与猫咖常客', spiritRoot: '粉霞幻灵根', specialty: '打完代肝单顺手从猫咖溜进宗门箱子，塞进一篇写着《温馨小剧情》的墓园玉简' },
  { name: 'firefly', realm: '破境散修 · 33级魔王曲选手', spiritRoot: '奔雷⚡灵根（完全非流萤本人）', specialty: '王者掉回白银仍敢拿红紫全脸单挑宗门最难音游秘境，常精准捉包院长去别家串门' },
  { name: '忻', realm: '晨间清风散修 · Mio推', spiritRoot: '水玉灵根（日服MMJ）', specialty: '一夜写完五天假作业，拿着平板吓完老爸再进来把大家昨晚没写完的贴条一个个点亮回复安慰' },
  { name: '我是小姐姐臆响', realm: '新晋LV28御史 · 爱丽丝推', spiritRoot: '直言不讳灵根', specialty: '全宗最后一个进山门，每次掀开玉简箱看见地狱刀子就暴走高喊“你们良心呢”' },
];

const RANDOM_EVENTS: { title: string; log: string; outcome: string }[] = [
  {
    title: '和平修仙日常 #01 · 花房漏光排查',
    log: 'akado赤毒 刚做好雪音和沐安的拼豆图纸，打开光影发现玻璃花房二楼缺了块浅青玻璃，顺手扩建出整座悬空药草亭和暗橙躲懒小石室。',
    outcome: '烬缄把《农夫乐事》炉灶搬进后院 · 全宗灵气舒适度 +67',
  },
  {
    title: '和平修仙日常 #02 · 六十七级台阶玄学渡劫',
    log: '当一次福瑞控吧顶着妈妈淘汰的卡顿旧手机想冲上第 67 级台阶拍照，大粪缠绕刚好领着杯子狗路过把她顶进草丛，一旁刚交完国旗护卫队押金的 bdcs 平静补刀：“悲哀啊。”',
    outcome: '全宗一起蹲第六十七级台阶截了张纪念照',
  },
  {
    title: '和平修仙日常 #03 · 丹炉禁酒突击检查',
    log: '猫猫没骑车慢悠悠溜进门，刚想往丹炉边藏两坛低度果酒，被滴酒不沾也一点辣不吃的烬缄连坛子带木勺直接端进背包最底层。',
    outcome: '猫猫清唱两段慢歌才换回一碗不辣的热梨汤',
  },
  {
    title: '和平修仙日常 #04 · 藏经阁与蛋仔催玩警报',
    log: '不想早起顶着微积分 66 分的喜悦把红石灯接上屋檐，早期待班的噗噗噗路过顺手帮着调了调角度；结果正主血魔根本没装战斗插件，在门口发消息喊“烬缄快退 MC 陪我玩蛋仔”，转身被亭林威胁加写十遍戒同所大刀。',
    outcome: '血魔瞬间喊“亭林姐姐我错了”溜回写文',
  },
  {
    title: '和平修仙日常 #05 · 拼豆图纸与深夜躲懒室',
    log: '为了给刚断交六百天“深交”的自己换口气，akado赤毒在悬崖石洞放了两排深云杉矮凳，门口告示牌禁止一切硬鸡汤与古言推荐。',
    outcome: '我是小姐姐臆响检查一圈点头：“这间总算有点人样和良心了！”',
  },
  {
    title: '和平修仙日常 #06 · 湖北猫咖送来《温馨小剧情》',
    log: '遐想刚结完两单游戏代肝从湖北猫咖回家，往宗门门口木箱塞进几张标着比心记号的玉简后深藏功与名；翌日早晨爬楼的忻看见大伙儿半夜被刀哭，挨个留了一句安慰贴条。',
    outcome: 'firefly 感叹一句“烂人虽然多但咱们这帮人在这遇上了”，然后开打 33 级魔王曲',
  },
];

export function AkadoMcPage({
  isNightTheme,
  onBackToPortal,
  onOpenStory,
}: AkadoMcPageProps) {
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>(SECT_BUILDINGS[0].id);
  const [eventIndex, setEventIndex] = useState<number>(0);
  const [fortuneResult, setFortuneResult] = useState<{
    member: string;
    spirit: string;
    luck: string;
  }>({
    member: 'akado赤毒',
    spirit: '木土建房双灵根 · 宜搬云杉木与铺发光水渠',
    luck: '今日适合开和平模式在河谷边再多摆八盏红石灯笼（吉）',
  });

  const activeBuilding =
    SECT_BUILDINGS.find((b) => b.id === selectedBuildingId) ?? SECT_BUILDINGS[0];
  const currentEvent = RANDOM_EVENTS[eventIndex];

  const handleDrawFortune = () => {
    const nextIdx = (eventIndex + 1) % RANDOM_EVENTS.length;
    setEventIndex(nextIdx);
    const randomMember =
      MEMBER_CULTIVATION[(nextIdx * 3 + 2) % MEMBER_CULTIVATION.length];
    const luckNotes = [
      '忌开高难红名秘境，宜去花房帮赤毒挑楼梯砖色',
      '抽卡别卡 67 抽收手，先跟 yukki 打两首 24 级复健歌',
      '今晚写稿别删最后一句，保存进云端再去睡觉（大吉）',
      '冰箱第二层有常温乌龙茶，别偷摸那罐三度气泡酒',
    ];
    setFortuneResult({
      member: randomMember.name,
      spirit: randomMember.spiritRoot,
      luck: luckNotes[nextIdx % luckNotes.length],
    });
  };

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const jadeAccent = isNightTheme ? 'text-[#89B59E]' : 'text-[#2D6A4F]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const btnPrimary = isNightTheme
    ? 'bg-[#89B59E] text-[#141311] hover:bg-[#9FC8B2]'
    : 'bg-[#2D6A4F] text-[#F4EFE6] hover:bg-[#23533D]';

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6 lg:px-8 lg:py-14">
        <header className={`border-b-2 pb-7 ${borderCol}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToPortal}
              className={`inline-flex items-center gap-1.5 text-xs cursor-pointer hover:underline underline-offset-4 ${muted}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>回到刊物封面</span>
            </button>

            <button
              type="button"
              onClick={onOpenStory}
              className={`border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer hover:border-current ${jadeAccent}`}
            >
              去读《akado赤毒的MC修仙模组宗门实录》 →
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className={`font-code text-xs ${muted}`}>
                方块修仙存档 · 和平建造宗门《子供宗》
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                akado赤毒 的 MC 修仙模组工坊
              </h1>
              <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed ${muted}`}>
                别人在修仙模组里忙着刷功法、打妖兽、卷境界飞升，只有 akado赤毒 把服务器开在和平模式，兴致勃勃地把“玻璃花房”“纳凉木桥”和“炼丹果茶铺”搬进了仙山云海里，顺手给群友每人派了块宗门木牌。
              </p>
            </div>

            <div className={`font-code text-xs tabular-nums ${muted}`}>
              服务器难度：和平建造为主 · 坐标基准 (167, 72, -67)
            </div>
          </div>
        </header>

        {/* Top Interactive Split: Blueprint Map + Fortune Generator */}
        <section className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[7fr_5fr]">
          {/* Sect Architectural Map Selector */}
          <div className={`border p-6 rounded-[2px] ${borderCol} ${cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-current/15">
              <div className="flex items-center gap-2">
                <Compass className={`h-4 w-4 ${jadeAccent}`} aria-hidden="true" />
                <h2 className="font-editorial text-lg font-semibold">《子供宗》方块山门施工图</h2>
              </div>
              <span className={`font-code text-[11px] ${muted}`}>点击建筑区块查看施工实录</span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SECT_BUILDINGS.map((b) => {
                const selected = b.id === activeBuilding.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBuildingId(b.id)}
                    className={`border p-4 text-left cursor-pointer transition-colors rounded-[2px] ${
                      selected
                        ? isNightTheme
                          ? 'border-[#89B59E] bg-[#89B59E]/10'
                          : 'border-[#2D6A4F] bg-[#2D6A4F]/10'
                        : `${borderCol} hover:bg-current/5`
                    }`}
                  >
                    <p className={`font-code text-[10px] tabular-nums ${muted}`}>{b.coords}</p>
                    <p className={`mt-1 font-editorial text-base font-semibold ${selected ? jadeAccent : ''}`}>
                      {b.name}
                    </p>
                    <p className={`mt-1 text-xs ${muted}`}>{b.builder}</p>
                  </button>
                );
              })}
            </div>

            <article className={`mt-6 border-t pt-5 ${borderCol}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className={`font-editorial text-xl font-semibold ${jadeAccent}`}>
                  {activeBuilding.name}
                </h3>
                <span className={`font-code text-xs ${muted}`}>{activeBuilding.coords}</span>
              </div>
              <p className={`mt-1.5 font-code text-[11px] ${muted}`}>
                主用方块：{activeBuilding.materials}
              </p>
              <p className="mt-3 text-sm leading-[1.85]">{activeBuilding.summary}</p>
              <p className={`mt-3 border-t border-dashed pt-3 text-xs leading-relaxed ${borderCol} ${muted}`}>
                <span className={`font-medium mr-1.5 ${accent}`}>施工趣闻：</span>
                {activeBuilding.anecdote}
              </p>
            </article>
          </div>

          {/* Right Column: Interactive Sect Daily Simulator / Fortune Drawer */}
          <div className="space-y-6">
            <div className={`border p-6 rounded-[2px] ${borderCol}`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-editorial text-lg font-semibold">宗门日常与灵根抽签机</h2>
                <button
                  type="button"
                  onClick={handleDrawFortune}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${btnPrimary}`}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>推演下一条宗门趣事</span>
                </button>
              </div>

              <div className={`mt-5 border p-4 rounded-[2px] ${borderCol} ${cardBg}`}>
                <p className={`font-code text-[11px] uppercase tracking-wider ${jadeAccent}`}>
                  {currentEvent.title}
                </p>
                <p className="mt-2.5 text-sm leading-[1.85]">{currentEvent.log}</p>
                <p className={`mt-3 border-t pt-2.5 text-xs font-medium ${borderCol} ${accent}`}>
                  结果：{currentEvent.outcome}
                </p>
              </div>

              <div className={`mt-5 border-t pt-4 ${borderCol}`}>
                <p className={`font-code text-[11px] uppercase tracking-wider ${muted}`}>
                  今日值守弟子运势签
                </p>
                <dl className="mt-2.5 space-y-1.5 text-xs">
                  <div className="flex gap-2">
                    <dt className={`w-16 shrink-0 ${muted}`}>抽中成员</dt>
                    <dd className="font-semibold">{fortuneResult.member}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className={`w-16 shrink-0 ${muted}`}>灵根属性</dt>
                    <dd>{fortuneResult.spirit}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className={`w-16 shrink-0 ${muted}`}>宗门签文</dt>
                    <dd className={jadeAccent}>{fortuneResult.luck}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className={`border p-5 rounded-[2px] text-xs leading-relaxed ${borderCol} ${muted}`}>
              <p className="font-editorial text-sm font-semibold text-current">
                akado赤毒 的修仙服务器三不原则
              </p>
              <ol className="mt-2.5 list-decimal pl-4 space-y-1.5">
                <li>怪物刷新永远调成和平或者只在偏僻刷怪塔外开，花房周围绝不放苦力怕；</li>
                <li>炼丹炉主要拿来煮梨汤和做装饰光源，炸毁地板砖的同志负责自己挖石砖补平；</li>
                <li>第六十七级台阶纯粹是顺手多铺了一格，大家截完“67”图记得顺手把花盆摆整齐。</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Bottom Member Cultivation Roster */}
        <section aria-label="子供宗全员修行录" className="mt-12">
          <div className={`border-b pb-3 flex items-baseline justify-between gap-2 ${borderCol}`}>
            <h2 className="font-editorial text-xl font-semibold">《子供宗》全员群友修仙花名册（{MEMBER_CULTIVATION.length} 位）</h2>
            <span className={`font-code text-xs ${muted}`}>和平创造与《农夫乐事》为主 · 休闲共建档</span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2 lg:grid-cols-3">
            {MEMBER_CULTIVATION.map((item) => (
              <article key={item.name} className={`border-t pt-4 ${borderCol}`}>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-editorial text-lg font-semibold">{item.name}</h3>
                  <span className={`font-code text-[11px] ${jadeAccent}`}>{item.realm}</span>
                </div>
                <p className={`mt-1 text-xs font-medium ${accent}`}>{item.spiritRoot}</p>
                <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>{item.specialty}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
