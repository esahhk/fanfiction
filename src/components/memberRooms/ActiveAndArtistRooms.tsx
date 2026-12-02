import { AlarmClock, ArrowRight, Eye, Flame, Zap } from 'lucide-react';
import { useState } from 'react';
import type { RoomThemeProps } from './CoreTrioAndAdminRooms';

export function FireflyRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [combo, setCombo] = useState(0);
  const [gachaLog, setGachaLog] = useState('糖四 200 抽暂未下池：随时准备用⚡闪电镇场。');
  const [quizAnswer, setQuizAnswer] = useState<string>('');

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 71809 Room 33 Demon Song Clicker */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Zap className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">71809 房号 · 33 级魔王曲指力台</h3>
          </div>
          <span className={`font-code text-xs tabular-nums ${accent}`}>{combo} COMBO</span>
        </div>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          “不打紫的是胆小鬼⚡️⚡️⚡️”——哪怕王者荣耀刚掉回白银、两点还要去公会打卡，音游手速照样稳压全群。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCombo((c) => c + 1)}
            className={`rounded-[2px] px-4 py-2 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            连点打紫 33（{combo === 66 ? '下一击67!!' : '+1 Combo'}）
          </button>
          <button
            type="button"
            onClick={() => {
              setCombo(0);
              setGachaLog('纳尼！？两百抽扔进糖四池子全是歪卡无当期，赶紧发三道⚡压压惊！');
            }}
            className={`rounded-[2px] border px-3 py-2 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            试试糖四 200 抽
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${muted}`}>
          {combo === 67 ? '刚好踩中 67 连击！！全体群友起立喊了一声 6767！' : gachaLog}
        </p>
      </section>

      {/* Identity Quiz: Firefly vs Xuemo */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">防认错快速自检：firefly 与流萤院长</h3>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          当年连群友都差点把两个同义中英文 ID 搞混！请问下面哪一句绝对出自英文 ID 的 <code className="font-code">firefly</code>？
        </p>

        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={() => setQuizAnswer('答对！“院长”是中文名流萤/血魔；firefly 自己可是敢挑 33 魔王曲和发闪电的大佬⚡')}
            className={`block w-full rounded-[2px] border px-3 py-2 text-left text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            A. “院长去五仁的 sekai 了！纳尼，不打紫的是胆小鬼⚡️⚡️⚡️”
          </button>
          <button
            type="button"
            onClick={() => setQuizAnswer('答错啦——这句只打红 25、偷藏奏和爱莉快递、晚上九点半溜去陪对象的才是群主流萤（血魔/院长）！')}
            className={`block w-full rounded-[2px] border px-3 py-2 text-left text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            B. “我左手打过麻药最高只能打红 25 嘛，外公还没出门不敢取中通快递~~”
          </button>
        </div>

        {quizAnswer && <p className={`mt-3 text-xs ${accent}`}>{quizAnswer}</p>}
        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-24')}
          className={`mt-2 block text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读《71809 沉船三人组》 →
        </button>
      </section>
    </div>
  );
}

export function YangqiRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [altIdx, setAltIdx] = useState(0);
  const [experimentIdx, setExperimentIdx] = useState(0);

  const alts = [
    { name: '主号 · 氧气', vibe: '理直气壮喊“我是爷们儿”，但其实半夜两百度散光盯手机盯到眼前发黑' },
    { name: '备用机 1 号小马甲', vibe: '凌晨一点偷刷克苏鲁《糖画》并顺手摸进去看看铁三角睡没睡' },
    { name: '备用机 2 号灰色小号', vibe: '发完一句“是山在往摩托艇下面运动呀”立刻深藏功与名下线' },
    { name: '实况观察员马甲', vibe: '专门负责从 QQ 聊天导出一键提取 `猫猫.skill` 顺带拆穿某 AI 把血魔和院长认成两个人' },
  ];

  const experiments = [
    '凌晨 01:08 实验日志：空腹干喝了半勺厨房花生油，现身结果——真的会胃疼，千万别效仿。',
    '凌晨 01:40 实验日志：舔完一口纯食盐后在群里嚎叫苦到想吐，然后喝了两杯白开水冷静下来。',
    '凌晨 02:15 感悟：人生其实瞎活就行了吗，一规划好老天爷准知道从哪里开始整你。',
  ];

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Eye className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">备用机五只小号切换轮盘</h3>
          </div>
          <button
            type="button"
            onClick={() => setAltIdx((i) => (i + 1) % alts.length)}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            切下一只小号 ({altIdx + 1}/{alts.length})
          </button>
        </div>

        <div className={`mt-3 border p-4 rounded-[2px] ${borderCol}`}>
          <p className="font-editorial text-base font-semibold">{alts[altIdx].name}</p>
          <p className={`mt-1.5 text-xs leading-relaxed ${muted}`}>{alts[altIdx].vibe}</p>
        </div>

        <p className={`mt-3 text-[11px] ${muted}`}>
          注：全群仅猫猫与氧气拥有真实备用机，亭林没有备用机。
        </p>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">凌晨抽象实验与提取 Skill 吐槽匣</h3>
          <button
            type="button"
            onClick={() => setExperimentIdx((i) => (i + 1) % experiments.length)}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            翻下一篇实验记录
          </button>
        </div>

        <p className={`mt-3 border p-3.5 rounded-[2px] text-xs leading-[1.85] ${borderCol}`}>
          {experiments[experimentIdx]}
        </p>

        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-23')}
          className={`mt-3 text-xs underline underline-offset-4 cursor-pointer ${accent}`}
        >
          去读《五个灰小号、喝油实验与凌晨语音》 →
        </button>
      </section>
    </div>
  );
}

const PIXEL_PALETTE = ['transparent', '#8F3D38', '#2B4C7E', '#2D6A4F', '#C5A059', '#1D1B18'];

export function AkadoRoom({ isNightTheme, onNavigatePage, onOpenStory }: RoomThemeProps) {
  // 8x8 interactive perler bead grid!
  const [grid, setGrid] = useState<number[]>(() => [
    0, 0, 1, 1, 1, 1, 0, 0,
    0, 1, 2, 2, 2, 2, 1, 0,
    1, 2, 5, 2, 2, 5, 2, 1,
    1, 2, 2, 2, 2, 2, 2, 1,
    0, 1, 3, 4, 4, 3, 1, 0,
    0, 0, 1, 3, 3, 1, 0, 0,
    0, 0, 2, 0, 0, 2, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0,
  ]);
  const [brush, setBrush] = useState<number>(1);

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const jade = isNightTheme ? 'text-[#89B59E]' : 'text-[#2D6A4F]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Interactive 8x8 Perler Bead Board */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">FF 四小只 · 可点击 8×8 拼豆图纸桌</h3>
          <button
            type="button"
            onClick={() => setGrid(Array(64).fill(0))}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            清空白板
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className={muted}>选豆色：</span>
          {[
            { idx: 1, name: '奏红' },
            { idx: 2, name: '雪音蓝' },
            { idx: 3, name: '青苔绿' },
            { idx: 4, name: '金米' },
            { idx: 5, name: '墨黑' },
            { idx: 0, name: '空豆' },
          ].map((c) => (
            <button
              key={c.idx}
              type="button"
              onClick={() => setBrush(c.idx)}
              className={`rounded-[2px] border px-2 py-0.5 text-[11px] cursor-pointer ${
                brush === c.idx ? `font-semibold ring-1 ring-current ${borderCol}` : `${borderCol} opacity-75`
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div
          className="mt-4 grid grid-cols-8 gap-1 w-48"
          aria-label="8乘8拼豆画板"
        >
          {grid.map((cell, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`第${Math.floor(idx / 8) + 1}行第${(idx % 8) + 1}列拼豆`}
              onClick={() =>
                setGrid((prev) => prev.map((v, i) => (i === idx ? brush : v)))
              }
              className={`h-5 w-5 rounded-full border cursor-pointer transition-transform hover:scale-110 ${borderCol}`}
              style={{ backgroundColor: PIXEL_PALETTE[cell] }}
            />
          ))}
        </div>
      </section>

      {/* LOFTER Mingqian Zheku Tea & Peace Mode MC Link */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">老福特“明前折枯茶” &amp; 和平山门分流</h3>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          前阵子刚决然断掉一段快六百天的越界深交，因此更懂得“朋友间讲分寸”有多重要。老福特那本只写不催，现实能一口气骑行十五公里，线上在 MC《子供宗》点亮花房灯笼。
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigatePage('akado-mc')}
            className={`inline-flex items-center gap-1.5 rounded-[2px] px-4 py-2 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#89B59E] text-[#141311]' : 'bg-[#2D6A4F] text-[#F4EFE6]'
            }`}
          >
            <span>进入完整《子供宗》MC 修仙工坊</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-12')}
            className={`text-xs underline underline-offset-4 cursor-pointer self-center ${jade}`}
          >
            读修仙模组长篇 →
          </button>
        </div>
      </section>
    </div>
  );
}

export function PupupuRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [selectedCite, setSelectedCite] = useState(0);

  const cites = [
    {
      speaker: '烬缄（完整导出原档）',
      quote: '噗噗噗和魅魔是在群里确认关系的吗',
      note: '实锤噗噗噗与魅魔在群里确定了关系（与“不想早起”完全无关）。',
    },
    {
      speaker: '流萤 / 血魔（完整导出原档）',
      quote: '噗噗噗！！ / 魅魔！！',
      note: '连着刷屏喊人时把这对小情侣紧挨着点出来。',
    },
    {
      speaker: '氧气（完整导出原档）',
      quote: '哈基米想了一会儿想到了噗噗噗',
      note: '导出记录里极少数的旁白提及之一。',
    },
    {
      speaker: '猫猫（回复引用原档）',
      quote: '[回复：@猫猫 ？求你了，你去找噗噗噗和魅魔] 不行，他说没事找依劲',
      note: '再一次证明完整聊天记录里没有噗噗噗本人的直接发言，只有大家把她和魅魔并排提起。',
    },
  ];

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">聊天记录旁白档案盒（本人发言 0 条）</h3>
          <span className={`font-code text-xs ${accent}`}>伴侣：魅魔</span>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          重要纠偏：在导入的两份完整 QQ 聊天记录中，没有“噗噗噗”本人发出的消息，微积分 66 分与《劝学》千字检讨归“不想早起”所有。点击查看旁人聊天里对她的四处提及：
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {cites.map((item, idx) => (
            <button
              key={item.speaker}
              type="button"
              onClick={() => setSelectedCite(idx)}
              className={`rounded-[2px] border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                selectedCite === idx
                  ? isNightTheme
                    ? 'border-[#C88E83] bg-[#C88E83]/20 font-medium'
                    : 'border-[#8F3D38] bg-[#8F3D38]/12 font-medium text-[#8F3D38]'
                  : `${borderCol} hover:bg-current/5`
              }`}
            >
              旁白提及 #{idx + 1}
            </button>
          ))}
        </div>

        <div className={`mt-3 border p-3.5 rounded-[2px] text-xs leading-relaxed ${borderCol}`}>
          <p className={`font-medium ${accent}`}>{cites[selectedCite].speaker}</p>
          <p className="mt-1 font-code">{cites[selectedCite].quote}</p>
          <p className={`mt-1.5 ${muted}`}>{cites[selectedCite].note}</p>
        </div>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">早期待班群主交接牌 &amp; 情侣吃瓜角</h3>
        <p className={`mt-2 text-xs leading-[1.8] ${muted}`}>
          在《子供集》夏末建群早期连载里，噗噗噗经常替信号卡住或者跑去陪外婆、赶初三卷子的群主血魔顶两天班。与“不想早起”是两位完全不同的群友——各自保留独立档案与房间，不再混编。
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-1')}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            读建群代班首篇 →
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-21')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            看全群点名《噗噗噗 × 魅魔》 →
          </button>
        </div>
      </section>
    </div>
  );
}

export function BuxiangzaoqiRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [wakeHour, setWakeHour] = useState(11);
  const [snapMsg, setSnapMsg] = useState('');
  const [friesLog, setFriesLog] = useState('尚未点击吐槽。');

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  const handleSetWake = (val: number) => {
    if (val < 11) {
      setWakeHour(11);
      setSnapMsg('警报！网名就叫“不想早起”，11:00 之前拨的闹钟已自动弹回十一点整（）');
    } else {
      setWakeHour(val);
      setSnapMsg('舒服：1.18 放第一个没有寒假作业的寒假，睡到十一点刚醒顺便拍两张泥电银杏（）');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <AlarmClock className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">绝不早起弹回闹钟（{wakeHour}:00）</h3>
          </div>
          <span className={`font-code text-xs ${accent}`}>微积分 66 / 均分 74.44</span>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          泥电银杏大一新生（67 条发言 · 与噗噗噗不是同一人）。1.12 考完 1.18 零寒假作业解放，试着把他的起床时间往 11 点以前调调看：
        </p>

        <div className="mt-4">
          <input
            type="range"
            min={6}
            max={13}
            value={wakeHour}
            aria-label="调整起床小时"
            onChange={(e) => handleSetWake(Number(e.target.value))}
            className="w-full accent-[#8F3D38]"
          />
          <div className={`mt-1 flex justify-between font-code text-[11px] ${muted}`}>
            <span>6:00 (早读梦魇)</span>
            <span>11:00 (底线)</span>
            <span>13:00 (真香)</span>
          </div>
        </div>

        {snapMsg && <p className={`mt-3 text-xs ${accent}`}>{snapMsg}</p>}
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">《劝学》千字检讨 &amp; 逻辑拆穿《温馨小剧情》</h3>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          高中错一句“蟹六跪而二螯”写了整整一千字检讨（还自称写检讨得心应手），班会领过热的棒打鲜橙，明确表示自己“没有自找刀吃的习惯”。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setFriesLog(
                '不想早起：“死了的不合逻辑啊（）难不成是 ena 走之前放个空的薯条盒在茶几上然后打开电视放 mmj 视频，然后才出去？”'
              )
            }
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            点击查看他对《温馨小剧情》吐槽
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-25')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            读《一月十八日零作业宣言》 →
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${accent}`}>{friesLog}</p>
      </section>
    </div>
  );
}

export function BdcsRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [pullCount, setPullCount] = useState(0);
  const [phrase, setPhrase] = useState('国旗护卫队两百元押金领回四年老衣，放衣柜里整整齐齐。');
  const [shihoGot, setShihoGot] = useState(false);

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  const handleDrawShiho = () => {
    const next = pullCount + 50;
    setPullCount(next);
    if (next >= 200) {
      setShihoGot(false);
      setPhrase('200 抽满井了居然还是没看见日野森志步（绿色贝斯女子）。“悲哀啊。”');
    } else {
      setPhrase(`第 ${next} 抽：紫光一闪歪出别团，默默刷出一把音游彩 28 冷静一下。“悲哀啊。”`);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">“悲哀啊。” &amp; 200 抽日野森志步水井桌</h3>
          <span className={`font-code text-xs tabular-nums ${accent}`}>已投 {pullCount} / 200 抽</span>
        </div>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          2011 年 9 月生初中生：从来不发 QQ 空间动态，一两点老实做完作业也会稳稳敲出红 30 紫 27 彩 28。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDrawShiho}
            className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            丢 50 抽蹲绿色贝斯女子
          </button>
          <button
            type="button"
            onClick={() => {
              setPullCount(0);
              setShihoGot(true);
              setPhrase('玄学重置！下一次攒完寒假钻一定不歪出卡！');
            }}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            重置水钻井 ({shihoGot ? '攒钻中' : '重新来'})
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${accent}`}>{phrase}</p>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">四年包浆国旗护卫队旧制服 &amp; 战绩箱</h3>
        <dl className={`mt-3 space-y-2 text-xs`}>
          <div className="flex justify-between">
            <dt className={muted}>音游实际难度</dt>
            <dd className="font-code">红 30 · 紫 27 · 彩 28</dd>
          </div>
          <div className="flex justify-between">
            <dt className={muted}>护卫队制服账</dt>
            <dd>¥200 押金 · 已穿四年包浆</dd>
          </div>
          <div className="flex justify-between">
            <dt className={muted}>核心口癖</dt>
            <dd className={accent}>“悲哀啊。” / “纳尼” / “紫啧”</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-24')}
          className={`mt-4 block text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读《71809 沉船三人组》 →
        </button>
      </section>
    </div>
  );
}

export function FurryRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [savings, setSavings] = useState(1250);
  const [draft, setDraft] = useState('');
  const [laggedText, setLaggedText] = useState('用妈妈淘汰发烫旧机发条消息卡半分钟……');
  const [isLagging, setIsLagging] = useState(false);
  // 6x6 simple fluffy paw pixel doodle
  const [paw, setPaw] = useState<boolean[]>([
    false, true, false, false, true, false,
    true, true, false, false, true, true,
    false, false, true, true, false, false,
    false, true, true, true, true, false,
    false, true, true, true, true, false,
    false, false, true, true, false, false,
  ]);

  const sendWithPhoneLag = () => {
    const clean = draft.trim();
    if (!clean) return;
    setIsLagging(true);
    setDraft('');
    window.setTimeout(() => {
      setLaggedText(`【卡顿1.2秒终于弹出】“${clean}” — 还要提醒大家记下四小只生日啊！！`);
      setIsLagging(false);
    }, 1150);
  };

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Mom's Laggy Phone + 3000 RMB Piggy Bank */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Flame className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">妈妈旧机延迟打字框 &amp; 3000 元压岁钱罐</h3>
          </div>
          <span className={`font-code text-xs tabular-nums ${accent}`}>¥{savings} / ¥3000</span>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          初二老二实录：英语期中刚蹭上 32 分、语文 88 数学 82，穿着冰墩墩校服红跑道染红鞋底，指望压岁钱凑够三千换新手机！
        </p>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="体验发消息会卡顿一秒半的旧机…"
            className={`min-w-0 flex-1 rounded-[2px] border px-2.5 py-1.5 text-xs bg-transparent ${borderCol}`}
          />
          <button
            type="button"
            onClick={sendWithPhoneLag}
            disabled={isLagging}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50 ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            {isLagging ? '发热卡顿中…' : '发送'}
          </button>
        </div>

        <p className={`mt-2 text-xs ${accent}`}>{laggedText}</p>

        <div className={`mt-3 flex items-center justify-between border-t pt-3 text-xs ${borderCol}`}>
          <button
            type="button"
            onClick={() => setSavings((s) => Math.min(3000, s + 250))}
            className={`rounded-[2px] border px-3 py-1 cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            往存钱罐塞 +250 元压岁钱
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-25')}
            className={`underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
          >
            读冰墩墩校服章 →
          </button>
        </div>
      </section>

      {/* Fluffy Animal Doodle Board */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">画毛茸茸小动物爪印写字板</h3>
          <button
            type="button"
            onClick={() => setPaw(Array(36).fill(false))}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            擦掉重画
          </button>
        </div>
        <p className={`mt-2 text-xs ${muted}`}>
          “画小动物好得劲！！四小只过生日前一周谁在群里记得叫我画贺图呀！”
        </p>
        <div className="mt-4 grid grid-cols-6 gap-1.5 w-36">
          {paw.map((filled, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`小动物像素格 ${idx + 1}`}
              onClick={() => setPaw((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
              className={`h-5 w-5 rounded-[2px] border cursor-pointer transition-colors ${borderCol} ${
                filled
                  ? isNightTheme
                    ? 'bg-[#D4A79E]'
                    : 'bg-[#8F3D38]'
                  : 'bg-transparent hover:bg-current/10'
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
