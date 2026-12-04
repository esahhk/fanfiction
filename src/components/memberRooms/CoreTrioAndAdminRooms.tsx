import { ArrowRight, Check, RefreshCw, Sparkles, Utensils } from 'lucide-react';
import { useState } from 'react';
import type { ActivePage } from '../TopBar';

export interface RoomThemeProps {
  isNightTheme: boolean;
  onNavigatePage: (page: ActivePage) => void;
  onOpenStory: (storyId: string) => void;
}

export function XuemoRoom({ isNightTheme, onNavigatePage, onOpenStory }: RoomThemeProps) {
  const [grandpaHome, setGrandpaHome] = useState(true);
  const [boxStatus, setBoxStatus] = useState<'sealed' | 'hidden'>('sealed');
  const [pickedChart, setPickedChart] = useState({ song: '红25 · 绝不超标选曲', level: '红25', note: '护手安稳，全连概率极高' });
  const [nineThirtyTick, setNineThirtyTick] = useState(false);

  const charts = [
    { song: '紫30 挑战门（禁区）', level: 'EXPERT 30', note: '打过麻醉针的手当场抗议，自动退回红25！' },
    { song: '25时静夜曲 · 红谱', level: 'EXPERT 25', note: '正好卡在手伤安全线以内，过关' },
    { song: '黄21 复健双押歌', level: 'HARD 21', note: '边跟对象聊天挂波浪号边轻松拿下' },
    { song: '蛋仔派对休闲躲猫猫', level: 'EGGY', note: '不打MC主线，催烬缄下蛋仔陪玩中' },
  ];

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Express Package Stealth Mission */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">中通十点快递 · 奏与爱莉娃娃抢救演练</h3>
          <span className={`font-code text-xs ${accent}`}>{grandpaHome ? '警报：外公在家' : '安全：外公出门了'}</span>
        </div>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          中通快递点早上十点才开门，绝不能让外公抢先代拿顺手拆掉箱子里的奏和爱莉娃娃！
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setGrandpaHome((v) => !v)}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer transition-colors ${borderCol} hover:bg-current/5`}
          >
            {grandpaHome ? '模拟外公出门买菜 →' : '← 切换回外公在客厅'}
          </button>
          <button
            type="button"
            onClick={() => setBoxStatus(grandpaHome ? 'sealed' : 'hidden')}
            className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            {grandpaHome ? '先忍住！假装写初三卷子' : '火速出门提中通塞进抽屉！'}
          </button>
        </div>

        <p className={`mt-3 border-t pt-3 text-xs leading-relaxed ${borderCol}`}>
          {grandpaHome
            ? boxStatus === 'sealed'
              ? '当前判断正确：客厅茶杯响着，千万忍住不能露出“等娃娃快递”的破绽。'
              : '安全藏好！奏跟爱莉安稳躺在抽屉角落。'
            : boxStatus === 'hidden'
              ? '成功截胡！奏和爱莉娃娃零损伤躲过外公拆箱危机，心情直接+67~~'
              : '外公刚刚出门买菜！趁现在快去把快递抱回房间。'}
        </p>
      </section>

      {/* Safe Red 25 Wheel + 9:30 Wavy Line Status */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">红 25 护手点歌轮盘 &amp; 九点半脱身卡</h3>
          <button
            type="button"
            onClick={() => {
              const next = charts[(charts.findIndex((c) => c.song === pickedChart.song) + 1) % charts.length];
              setPickedChart(next);
            }}
            className={`inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            <RefreshCw className="h-3 w-3" aria-hidden="true" />
            <span>换一首安全曲</span>
          </button>
        </div>

        <div className={`mt-3 border p-3.5 rounded-[2px] ${borderCol}`}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-editorial text-base font-semibold">{pickedChart.song}</span>
            <span className={`font-code text-xs ${accent}`}>{pickedChart.level}</span>
          </div>
          <p className={`mt-1 text-xs ${muted}`}>{pickedChart.note}</p>
        </div>

        <div className={`mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 ${borderCol}`}>
          <button
            type="button"
            onClick={() => setNineThirtyTick((v) => !v)}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            {nineThirtyTick ? '撤销波浪号收工宣言' : '21:30 挂上双波浪号去陪对象~~'}
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('memos')}
            className={`inline-flex items-center gap-1 text-xs underline underline-offset-4 cursor-pointer ${accent}`}
          >
            <span>查看二十八行“砰”便签</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        {nineThirtyTick && (
          <p className={`mt-2 text-xs ${accent}`}>
            流萤：“今天先写到这里啦大家晚安~~（其实转身偷偷跟对象私聊去了被亭林抓个正着）”
          </p>
        )}
        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-10')}
          className={`mt-2 text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读《vivo便签与小孩瓢虫雷迪PA》 →
        </button>
      </section>
    </div>
  );
}

export function MaomaoRoom({ isNightTheme, onNavigatePage, onOpenStory }: RoomThemeProps) {
  const [device, setDevice] = useState<'backup' | 'watch'>('backup');
  const [extras, setExtras] = useState<{ label: string; price: number; checked: boolean }[]>([
    { label: '纯安徽板面汤底（加细宽面）', price: 3.5, checked: true },
    { label: '豆皮一串（凑整差一点点）', price: 0.8, checked: true },
    { label: '卤鸡蛋（兜里4.3元超预算）', price: 1.5, checked: false },
    { label: '老板白送半勺葱花香菜', price: 0.0, checked: true },
  ]);
  const [delegateMsg, setDelegateMsg] = useState<string>('');

  const totalCost = extras.reduce((sum, i) => (i.checked ? sum + i.price : sum), 0);
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* 4.3 RMB Banmian Calculator */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">兜里 4.30 元 · 安徽板面精确配比账单</h3>
          <span className={`font-code text-xs tabular-nums ${totalCost <= 4.301 ? accent : 'text-amber-600'}`}>
            合计 ¥{totalCost.toFixed(2)} / ¥4.30
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {extras.map((item, idx) => (
            <label key={item.label} className="flex items-center justify-between gap-2 text-xs cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() =>
                    setExtras((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, checked: !x.checked } : x))
                    )
                  }
                />
                <span>{item.label}</span>
              </span>
              <span className={`font-code tabular-nums ${muted}`}>¥{item.price.toFixed(2)}</span>
            </label>
          ))}
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${muted}`}>
          {totalCost > 4.301
            ? '超出四块三毛零啦！只能咽咽口水去蹭同桌或把卤蛋取消。'
            : totalCost === 4.3
              ? '刚刚好 ¥4.30！连发群红包的五毛钱都凑不出来，但能吃饱一碗板面。'
              : '还有富余零头，不过还是买不起想要的电子琴（慢慢攒）。'}
        </p>
      </section>

      {/* Penalty Copy Delegate + Backup Phone / Watch Switch */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">《劝学/短歌行》分担器 &amp; 夜间工具台</h3>
          <button
            type="button"
            onClick={() => setDevice((d) => (d === 'backup' ? 'watch' : 'backup'))}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            切换：{device === 'backup' ? '藏好备用机' : '腕上电话手表'}
          </button>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          {device === 'backup'
            ? '当前设备：被窝里藏住的备用机（适合早上六点发 7″ 与 36″ 清唱语音条，小心学委巡查）。'
            : '当前设备：电话手表（屏幕小得只够回半句话，不能骑车只能步行坐公交去学校）。'}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setDelegateMsg('烬缄回：“？你脑子进板面汤了吧，我这边也在抄题整思维导图。别偷懒，写完吃梨。”')
            }
            className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            试图把《劝学》甩给烬缄分一半
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('maomao-singing')}
            className={`inline-flex items-center gap-1 rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            <span>进猫猫歌房试听 6:00 清唱</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {delegateMsg && (
          <p className={`mt-3 border-t pt-2.5 text-xs leading-relaxed ${borderCol} ${accent}`}>
            {delegateMsg}
          </p>
        )}

        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-23')}
          className={`mt-2 block text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读《安徽板面、六点嗓子与夜灯》 →
        </button>
      </section>
    </div>
  );
}

export function JinjianRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [bannedRemoved, setBannedRemoved] = useState<string[]>([]);
  const [lampLickMsg, setLampLickMsg] = useState('东北冬夜电线杆实验尚未重启。');

  const ingredients = [
    { id: 'beef', label: '煎原味牛肉饼', banned: false },
    { id: 'bun', label: '烤热面包胚', banned: false },
    { id: 'chili', label: '一勺红辣油（退散）', banned: true },
    { id: 'cilantro', label: '一把香菜末（退散）', banned: true },
    { id: 'raw', label: '三分熟生肉片（退散）', banned: true },
    { id: 'wine', label: '料理青梅酒（退散）', banned: true },
  ];

  const remainingBanned = ingredients.filter((i) => i.banned && !bannedRemoved.includes(i.id));
  const cleanReady = remainingBanned.length === 0;

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Zero-Spice Zero-Alcohol Farmer's Delight Workbench */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Utensils className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">MC《农夫乐事》零辣剔菜灶台</h3>
          </div>
          <span className={`font-code text-xs ${accent}`}>
            {cleanReady ? '清白可出锅' : `还剩 ${remainingBanned.length} 样禁忌配料`}
          </span>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          帮走读回家自己做饭的烬缄把辣椒、香菜、生肉和任何带酒精饮品全点掉，才能合成一块原味牛肉汉堡。
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {ingredients.map((ing) => {
            const removed = bannedRemoved.includes(ing.id);
            if (!ing.banned) {
              return (
                <span
                  key={ing.id}
                  className={`inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 text-xs ${borderCol}`}
                >
                  <Check className="h-3 w-3 opacity-60" aria-hidden="true" />
                  {ing.label}
                </span>
              );
            }
            return (
              <button
                key={ing.id}
                type="button"
                onClick={() =>
                  setBannedRemoved((prev) =>
                    prev.includes(ing.id) ? prev.filter((x) => x !== ing.id) : [...prev, ing.id]
                  )
                }
                className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                  removed
                    ? `line-through opacity-45 ${borderCol}`
                    : isNightTheme
                      ? 'border-[#C88E83] text-[#D4A79E] hover:bg-white/5'
                      : 'border-[#8F3D38] text-[#8F3D38] hover:bg-black/5'
                }`}
              >
                {removed ? `已扔：${ing.label}` : `剔除：${ing.label}`}
              </button>
            );
          })}
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${cleanReady ? accent : muted}`}>
          {cleanReady
            ? '合成成功！一盘绝无辣椒香菜生肉和酒精的《农夫乐事》原味汉堡端上了桌，连猫猫的那坛果酒也顺手被没收进背包底层。'
            : '炉火已经点起，先把带辣带酒和生肉的违禁料点干净。'}
        </p>
      </section>

      {/* Cold Iron Pole Experiment + Question Mark Reply Simulator */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">零下电线杆验证 &amp; 木头护短机</h3>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          09 年 12 月生东北走读生：穿单衣出门不是中二，纯粹是铁打的好奇心与嘴硬自尊。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setLampLickMsg('实测结论：根本不是甜的！只有金属铁锈味，还会粘掉半层舌尖皮（猫猫别学）。')
            }
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            测试舔冬夜铁电线杆
          </button>
          <button
            type="button"
            onClick={() =>
              setLampLickMsg('烬缄回复：“？少熬夜多吃饭，陌生号码别乱接。你跟亭林好端端的就行，老天塌下来我兜不了但小门缝能帮你抵着。”')
            }
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            发送矫情煽情话试试看
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs leading-relaxed ${borderCol} ${accent}`}>
          {lampLickMsg}
        </p>

        <div className="mt-3 flex flex-wrap gap-4">
          <a
            href="/?page=jinjian-maomao"
            className={`text-xs underline underline-offset-4 ${accent}`}
          >
            前往《烬缄 × 猫猫》独立番外单页 →
          </a>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-26')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
          >
            去读《给了我一个站脚的地方》 →
          </button>
        </div>
      </section>
    </div>
  );
}

export function TinglinRoom({ isNightTheme, onNavigatePage, onOpenStory }: RoomThemeProps) {
  const [account, setAccount] = useState<'main' | 'alt'>('main');
  const [deAiDone, setDeAiDone] = useState(false);

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Only One Main Phone Dual-Account Switcher */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">宜宾高三桌面 · 唯一自赚主力机双号切换</h3>
          <button
            type="button"
            onClick={() => setAccount((a) => (a === 'main' ? 'alt' : 'main'))}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            切换：{account === 'main' ? '大号（高三日常）' : '小号（写文逃难）'}
          </button>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          全群明确只有猫猫和氧气有备用机；亭林没有电脑也没有备用机，全凭自己一点点攒钱换来的唯一一台老化安卓主力机来回切双号。
        </p>

        <dl className={`mt-3 space-y-1.5 border-t pt-3 text-xs ${borderCol}`}>
          <div className="flex justify-between">
            <dt className={muted}>当前账号状态</dt>
            <dd className="font-medium">{account === 'main' ? '应付英语25分卷与家长盘问' : '狂敲《京剧猫》十二宗与25时刀子'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className={muted}>原神 UID</dt>
            <dd className="font-code">281304162（纳塔没力气肝）</dd>
          </div>
          <div className="flex justify-between">
            <dt className={muted}>拖欠稿费防线</dt>
            <dd className={accent}>《民法典》发过去催三百块（待回复）</dd>
          </div>
        </dl>
      </section>

      {/* Zero-AI Prose Scrubber */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">红笔强行划掉 AI 套话润色板</h3>
          <button
            type="button"
            onClick={() => setDeAiDone((v) => !v)}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            {deAiDone ? '还原模板腔对照' : '亭林亲手红笔划掉重改！'}
          </button>
        </div>

        <div className={`mt-3 border p-3.5 rounded-[2px] text-xs leading-[1.85] ${borderCol}`}>
          {!deAiDone ? (
            <p className={muted}>
              【修改前】他深吸一口气，眼眸中闪烁着复杂而克制的微光，喉结微动半晌说不出话，总而言之这不仅是一次分离，更是灵魂深处的双向共振。
            </p>
          ) : (
            <p>
              【改定】高三晚自习下课的风把阳台晾衣架吹得咣当响。她摸出兜里唯一那台老旧手机按熄屏，回群里敲了半句带着空格的话：“行 我先写了两百字 就这样 别瞎矫情”。
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => onNavigatePage('memos')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${accent}`}
          >
            翻看《小孩瓢虫雷迪pa》备忘录截图 →
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-10')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
          >
            读备忘录长篇 →
          </button>
        </div>
      </section>
    </div>
  );
}

export function XiaxiangRoom({ isNightTheme, onNavigatePage, onOpenStory }: RoomThemeProps) {
  const [showTruthEnding, setShowTruthEnding] = useState(false);
  const [persona, setPersona] = useState<'xiaxiang' | 'own'>('xiaxiang');
  const [catCafeSpend, setCatCafeSpend] = useState(18);
  const [beerSpend, setBeerSpend] = useState(10);

  const remaining = 40 - catCafeSpend - beerSpend;
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Hubei 40 RMB Budget */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">湖北 40 元日生活费预算板</h3>
          <button
            type="button"
            onClick={() => setPersona((p) => (p === 'xiaxiang' ? 'own' : 'xiaxiang'))}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            切换面貌：{persona === 'xiaxiang' ? '本尊·遐想（淡定）' : '第二人格·own（毒舌）'}
          </button>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          {persona === 'xiaxiang'
            ? '在湖北街头避开交警骑车去猫咖点杯饮品、再接两单红31消失或红28马戏团代肝凑生活费。'
            : 'own 上线吐槽：“每天四十块扣得明明白白，少来拿虚假海外时差贴我身上，老子人在湖北！”'}
        </p>

        <div className="mt-4 space-y-2.5 text-xs">
          <label className="block">
            <span className="flex justify-between">
              <span>猫咖入座 + 顺手买橘猫零食</span>
              <span className="font-code tabular-nums">¥{catCafeSpend}</span>
            </span>
            <input
              type="range"
              min={0}
              max={30}
              value={catCafeSpend}
              onChange={(e) => setCatCafeSpend(Number(e.target.value))}
              className="mt-1 w-full accent-[#8F3D38]"
            />
          </label>
          <label className="block">
            <span className="flex justify-between">
              <span>两罐低度果酒（压惊小酒）</span>
              <span className="font-code tabular-nums">¥{beerSpend}</span>
            </span>
            <input
              type="range"
              min={0}
              max={20}
              value={beerSpend}
              onChange={(e) => setBeerSpend(Number(e.target.value))}
              className="mt-1 w-full accent-[#8F3D38]"
            />
          </label>
        </div>

        <p className={`mt-3 border-t pt-2.5 font-code text-xs tabular-nums ${borderCol} ${remaining >= 10 ? accent : 'text-amber-600'}`}>
          今日剩吃饭钱：¥{remaining}（{remaining < 10 ? '得赶快再接一单代肝救命' : '够买盒饭加菜'}）
        </p>
      </section>

      {/* Glory Notes Plot Twist Simulator */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">荣耀笔记《温馨小剧情 🫰》刀片翻面器</h3>
          <button
            type="button"
            onClick={() => setShowTruthEnding((v) => !v)}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            {showTruthEnding ? '收起后五行刀片' : '点开《温馨小剧情》后五行！'}
          </button>
        </div>

        <div className={`mt-3 border p-3.5 rounded-[2px] text-xs leading-[1.85] ${borderCol}`}>
          <p>
            【前半截】瑞希和沐安趁着绘名出去逛街买了好几份金黄薯条回来，打开电视舒舒服服一起追 MMJ 演唱会，笑得眼睛眯成缝……
          </p>
          {showTruthEnding && (
            <p className={`mt-2.5 border-t pt-2.5 font-medium ${borderCol} ${accent}`}>
              【倒数五行】绘名擦干眼泪再次出门买完薯条和花束，走进墓园放在瑞希和沐安牌位前站了许久（不想早起看后当场发问：难不成走之前先把空薯条盒放茶几上才出去？）。
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => onNavigatePage('memos')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${accent}`}
          >
            看荣耀笔记原图 →
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-20')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
          >
            去读湖北猫咖长篇 →
          </button>
        </div>
      </section>
    </div>
  );
}

export function WinxRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [tabletTimer, setTabletTimer] = useState(40);
  const [bandIdx, setBandIdx] = useState(0);
  const bands = [
    { name: '《孤独摇滚》第二季期待中', note: '虹夏跟姐姐实在太好磕，补完两页政治题就去二刷live' },
    { name: '《Ave Mujica / 母鸡卡》', note: '边算怎么啃羊羹边画五角星吐槽名场面哈哈哈哈' },
    { name: '《梦限大 Mewtype》', note: '顺手查完日服彩谱链接：绝不能让平板白白被老妈收走' },
  ];

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">防收平板 40 分钟倒计时 &amp; 写阳对冲呼吁</h3>
          <span className={`font-code text-xs tabular-nums ${accent}`}>还剩 {tabletTimer} 分钟</span>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          秋假还要被按头补课写政治大题的调色盘winx / 故事书，虽然顶着管理员头衔但最怕被收走平板与看见全群狂发大刀。
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTabletTimer((t) => Math.max(0, t - 10))}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            做一张政治选择（-10 分钟）
          </button>
          <button
            type="button"
            onClick={() => setTabletTimer(40)}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            考完小测偷偷夺回 40 分钟！
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${muted}`}>
          {tabletTimer === 0
            ? '完了！！平板真被收走了！离开前喊一嗓子：“血魔快写点阳的！！跟这帮刀片对冲一下呀！！”'
            : '趁着还没被叫收机子，先滑进语音听一嗓子群主清唱或安利一把少女乐队！'}
        </p>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">少女乐队安利单与血魔夸夸墙</h3>
          </div>
          <button
            type="button"
            onClick={() => setBandIdx((i) => (i + 1) % bands.length)}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            下一部安利
          </button>
        </div>

        <div className={`mt-3 border p-4 rounded-[2px] ${borderCol}`}>
          <p className="font-editorial text-base font-semibold">{bands[bandIdx].name}</p>
          <p className={`mt-1.5 text-xs leading-relaxed ${muted}`}>{bands[bandIdx].note}</p>
        </div>

        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-23')}
          className={`mt-3 text-xs underline underline-offset-4 cursor-pointer ${accent}`}
        >
          去读《长篇贰拾叁 · 红25、防收平板与政治补课》 →
        </button>
      </section>
    </div>
  );
}
