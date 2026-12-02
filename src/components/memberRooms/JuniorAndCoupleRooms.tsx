import { Clock, Moon, Music, PartyPopper, ShieldAlert, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { RoomThemeProps } from './CoreTrioAndAdminRooms';

function playSynthTone(freq: number, type: OscillatorType, durationSec: number, gainPeak = 0.14) {
  if (typeof window === 'undefined') return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + durationSec + 0.02);
  window.setTimeout(() => void ctx.close(), Math.round(durationSec * 1000) + 120);
}

export function DafenRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [bedtimeOff, setBedtimeOff] = useState(false);
  const [bagGift, setBagGift] = useState('背好三丽鸥书包去上课，还带了一只白毛杯子狗挂件！');

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] transition-opacity ${borderCol} ${cardBg} ${bedtimeOff ? 'opacity-75' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Moon className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">21:30 小学生交手机关灯开关</h3>
          </div>
          <button
            type="button"
            onClick={() => setBedtimeOff((v) => !v)}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              bedtimeOff
                ? 'bg-emerald-700 text-white'
                : isNightTheme
                  ? 'bg-[#C88E83] text-[#141311]'
                  : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            {bedtimeOff ? '天亮早读拿回手机' : '九点半乖乖关灯睡觉！'}
          </button>
        </div>

        <p className={`mt-3 text-xs leading-relaxed ${muted}`}>
          {bedtimeOff
            ? '“大家晚安安 6767！明天还要背着三丽鸥书包去看看摔伤老师好点了没有。”（已关机盖被窝，手上的扣子小针孔擦过药了。）'
            : '小学生忙内报道！最近刚查出 25 度轻微散光，看见星野一歌帅气还是会狂夸一通，数学卷子 72 分里有个甲乙三角形写着 abo。'}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBagGift('为什么外卖不配送到我家门呀！！不过白毛杯子狗抱枕太软了好耶！')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            点一下外卖灵魂发问
          </button>
          <button
            type="button"
            onClick={() => setBagGift('跳了一小段《醋意摇》，6767 哈哈哈哈！')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            切一段《醋意摇》
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${accent}`}>{bagGift}</p>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">72 分小学数学卷与日常碎碎念卡片</h3>
        <ul className={`mt-3 space-y-2 text-xs ${muted}`}>
          <li>· 口头暗号：6767 · 星野一歌好帅气</li>
          <li>· 善良战绩：报告厅老师腰椎骨折被 120 拉走，认真难过哭了三次</li>
          <li>· 外号历史：大粪缠绕 / 奶屁小公主 / 神秘低龄小孩（绝非恶意外号）</li>
        </ul>
        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-24')}
          className={`mt-4 text-xs underline underline-offset-4 cursor-pointer ${accent}`}
        >
          去读《背不完的〈过秦论〉与三丽鸥书包》 →
        </button>
      </section>
    </div>
  );
}

export function YukkiRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [lastPlucked, setLastPlucked] = useState('点按任意一根入门贝斯弦试音（E1-G2）');

  const quotes = [
    { q: '《过秦论》接龙：及至始皇，奋六世之余烈，振长策而御宇内……', a: '下句：吞二周而亡诸侯，履至尊而制六合。' },
    { q: '《屈原列传》节选：屈平疾王听之不聪也，谗谄之蔽明也……', a: '下句：邪曲之害公也，方正之不容也。' },
    { q: '安慰小条：正常。自己状态不好了的时候仅凭语言安慰肯定没用。', a: '但再坚持一下，明年暑假我们就去疯玩好不好。' },
  ];

  const strings = [
    { label: 'G2 (98Hz)', freq: 98.0 },
    { label: 'D2 (73Hz)', freq: 73.42 },
    { label: 'A1 (55Hz)', freq: 55.0 },
    { label: 'E1 (41Hz)', freq: 41.2 },
  ];

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Real WebAudio 4-string Bass Tuner */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Volume2 className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">四弦入门贝斯调音试拨台</h3>
          </div>
          <span className={`font-code text-xs ${accent}`}>单推日野森志步</span>
        </div>

        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          高二早起背文政背到嗓子哑，哪怕那把新手琴平时搁墙角，还是能顺手拨一两下低沉的底音陪猫猫合拍。
        </p>

        <div className="mt-4 space-y-2">
          {strings.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                playSynthTone(s.freq, 'triangle', 0.85, 0.25);
                setLastPlucked(`刚刚拨响：${s.label} 低音共鸣（有略微打品车库音色哈哈）`);
              }}
              className={`flex w-full items-center justify-between border px-3 py-2 text-xs cursor-pointer transition-colors hover:bg-current/5 ${borderCol}`}
            >
              <span className="font-code">{s.label}</span>
              <span className={`h-[2px] flex-1 mx-4 ${isNightTheme ? 'bg-[#C88E83]/50' : 'bg-[#8F3D38]/50'}`} />
              <span className={accent}>拨弦</span>
            </button>
          ))}
        </div>

        <p className={`mt-3 text-xs ${muted}`}>{lastPlucked}</p>
      </section>

      {/* Classical Prose & Gentle Companion Box */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold">高二《过秦论》背诵签 &amp; 温柔棉垫句</h3>
          <button
            type="button"
            onClick={() => setQuoteIdx((i) => (i + 1) % quotes.length)}
            className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            抽下一张纸条
          </button>
        </div>

        <div className={`mt-3 border p-4 rounded-[2px] text-xs leading-[1.85] ${borderCol}`}>
          <p className="font-medium">{quotes[quoteIdx].q}</p>
          <p className={`mt-2 border-t pt-2 ${borderCol} ${accent}`}>{quotes[quoteIdx].a}</p>
        </div>

        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-26')}
          className={`mt-4 text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读《“仅凭语言安慰肯定没用”》 →
        </button>
      </section>
    </div>
  );
}

export function QiRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [ticking, setTicking] = useState(false);
  const [lastNote, setLastNote] = useState('按下方黑白键可发出极柔和的静音小钢琴音（绝不吵人）');
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!ticking) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }
    playSynthTone(920, 'sine', 0.045, 0.05);
    intervalRef.current = window.setInterval(() => {
      playSynthTone(880, 'sine', 0.04, 0.04);
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [ticking]);

  const notes = [
    { name: 'Do', freq: 261.63 },
    { name: 'Re', freq: 293.66 },
    { name: 'Mi', freq: 329.63 },
    { name: 'Fa', freq: 349.23 },
    { name: 'Sol', freq: 392.0 },
    { name: 'La', freq: 440.0 },
    { name: 'Si', freq: 493.88 },
  ];

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Real 60BPM Mechanical Watch Metronome */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Clock className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">凌晨一点 · 60BPM 老机械表伴读声</h3>
          </div>
          <button
            type="button"
            onClick={() => setTicking((v) => !v)}
            className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              ticking
                ? isNightTheme
                  ? 'bg-[#C88E83] text-[#141311]'
                  : 'bg-[#8F3D38] text-[#F4EFE6]'
                : `border ${borderCol} hover:bg-current/5`
            }`}
          >
            {ticking ? '停下机械表走针' : '开启极轻滴答声'}
          </button>
        </div>

        <p className={`mt-3 text-xs leading-relaxed ${muted}`}>
          白天拉上窗帘把群提醒关成静音的宵崎奏系守夜人。夜深了之后不讲废话，只在语音角落摆上那只准点轻响的老机械表陪大伙儿稳住心跳。
        </p>

        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-19')}
          className={`mt-4 text-xs underline underline-offset-4 cursor-pointer ${accent}`}
        >
          去读《凌晨两点半的静音麦与水下回声》 →
        </button>
      </section>

      {/* Soft Miniature Piano Keys */}
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center gap-1.5">
          <Music className={`h-4 w-4 ${accent}`} aria-hidden="true" />
          <h3 className="font-editorial text-lg font-semibold">桌角 7 键静音练习钢琴</h3>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {notes.map((n) => (
            <button
              key={n.name}
              type="button"
              onClick={() => {
                playSynthTone(n.freq, 'sine', 0.65, 0.1);
                setLastNote(`轻按下 ${n.name}（${n.freq}Hz）——声音收在屋子里不吵醒别人。`);
              }}
              className={`h-16 rounded-[2px] border flex flex-col items-center justify-end pb-2 font-code text-[11px] cursor-pointer transition-colors hover:bg-current/10 ${borderCol}`}
            >
              {n.name}
            </button>
          ))}
        </div>
        <p className={`mt-3 text-xs ${muted}`}>{lastNote}</p>
      </section>
    </div>
  );
}

export function XinRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [yoyoReply, setYoyoReply] = useState('平板智能体 yoyo 待命中（刚刚帮主人躲过一顿老爸盘问）。');
  const [gachaMsg, setGachaMsg] = useState('日服十连暂未开启（目标是假小子跟吸新发型）。');
  const [homeworkPct, setHomeworkPct] = useState(20);

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">平板 yoyo 解闷助手 &amp; 《魔法医生》惊魂</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setYoyoReply('yoyo：“主人，昨晚玩《魔法医生》声效差点把我爸吓出客厅了（”，快去关小半格音量！')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            问 yoyo 昨晚怎么吓到老爸
          </button>
          <button
            type="button"
            onClick={() => setYoyoReply('早上爬完楼的忻：“本来如果我看见的话我可以安慰的！大家早起一定要多穿两件呀（”')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            点击早起爬楼安慰框
          </button>
        </div>
        <p className={`mt-3 border-t pt-2.5 text-xs leading-relaxed ${borderCol} ${accent}`}>{yoyoReply}</p>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">日服三彩歪 MMJ 收发器 &amp; 一夜赶完五天假作业</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setGachaMsg('三彩全出 MMJ 了……不过终于如愿拿到吸的发型了好耶（顺手捡起千年没画画的手画 Mio）')}
            className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            点我抽日服三彩
          </button>
          <button
            type="button"
            onClick={() => setHomeworkPct((p) => (p >= 100 ? 20 : Math.min(100, p + 40)))}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            赶作业速度（{homeworkPct}%）
          </button>
        </div>
        <p className={`mt-3 text-xs ${muted}`}>{gachaMsg}</p>
        <p className={`mt-1 text-xs ${accent}`}>
          {homeworkPct >= 100 ? '极限奇迹：一夜肝完五天假期全部作业！！' : `还剩 ${100 - homeworkPct}% 假期作业今晚一定要飙完……`}
        </p>
        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-23')}
          className={`mt-2 block text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读拼豆与假小子草稿章 →
        </button>
      </section>
    </div>
  );
}

export function YixiangRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [stamped, setStamped] = useState(false);
  const [identityMsg, setIdentityMsg] = useState('虽然我是最后一个进群的，但我也是 LV28 的大佬呀！');

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">LV28 良心警报器：地狱设定拦截闸门</h3>
          </div>
          <span className={`font-code text-xs ${accent}`}>{stamped ? '已盖章退回' : '待检刀片'}</span>
        </div>

        <p className={`mt-3 border p-3 rounded-[2px] text-xs leading-relaxed ${borderCol} ${muted}`}>
          截获草稿片段：“……买完薯条之后大家高高兴兴回到家，结果一推开门发现全员都已经躺在墓园牌位上了……”
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStamped((v) => !v)}
            className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            {stamped ? '放行一篇糖文' : '啪地盖印：“你们良心呢！！”'}
          </button>
        </div>

        {stamped && (
          <p className={`mt-3 text-xs font-semibold ${accent}`}>
            【驳回退稿】我是小姐姐臆响：“大姐姐们求你们做个人吧！我要用爱丽丝德罗斯美图和上吊心把这么地狱的草稿全部洗掉！！”
          </p>
        )}
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">我是“臆响”不是湖北“遐想”正名站</h3>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          每次有人一边写着“墓园刀片”一边把名字顺手喊混，LV28 良心警报器都会立刻拎出两样防混证明：
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIdentityMsg('澄清第一条：我是“臆响”，是爱丽丝德罗斯推！买薯条进墓园那是湖北的“遐想（own）”干的！')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            点我一键辟谣
          </button>
          <button
            type="button"
            onClick={() => setIdentityMsg('猫猫在旁边大喊“我爱吃新人”，臆响反手回敬一句“上吊心吧（哈哈）”！')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            触发与猫猫拌嘴
          </button>
        </div>
        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${accent}`}>{identityMsg}</p>
        <button
          type="button"
          onClick={() => onOpenStory('kodo-story-24')}
          className={`mt-2 block text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
        >
          去读《微积分66分遇到LV28警报器》 →
        </button>
      </section>
    </div>
  );
}

export function CouplesRoom({ isNightTheme, onOpenStory }: RoomThemeProps) {
  const [fireworksCount, setFireworksCount] = useState(0);
  const [codeMsg, setCodeMsg] = useState('代码 1134913932：每次依劲和满天星出来发糖就被猫猫烬缄拍在公屏上的老梗。');

  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <PartyPopper className={`h-4 w-4 ${accent}`} aria-hidden="true" />
            <h3 className="font-editorial text-lg font-semibold">For Seies 生日礼炮 &amp; 全群情侣喜报</h3>
          </div>
          <span className={`font-code text-xs tabular-nums ${accent}`}>放过 {fireworksCount} 发祝寿礼炮</span>
        </div>

        <ul className={`mt-3 space-y-2 text-xs ${muted}`}>
          <li>· 青梅竹马 CP：依劲 × 满天星（日常瓜子前排观战 &amp; 1134913932 被起哄组）</li>
          <li>· 群内情侣二号：菡菡 × 烩面（顺手催血魔多写两百字正文组）</li>
          <li>· 群内情侣三号：噗噗噗 × 魅魔（由烬缄八卦发问确认过的一对，与不想早起非同一人）</li>
        </ul>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFireworksCount((c) => c + 1)}
            className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
              isNightTheme ? 'bg-[#C88E83] text-[#141311]' : 'bg-[#8F3D38] text-[#F4EFE6]'
            }`}
          >
            替 For Seies 放一声生日礼炮！
          </button>
          <button
            type="button"
            onClick={() => setCodeMsg('依劲：“停！！别刷 1134913932 了！！今天我是来祝 For Seies 生日快乐顺手吃《农夫乐事》无辣汉堡的！”')}
            className={`rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
          >
            丢出神秘代码 1134913932
          </button>
        </div>

        <p className={`mt-3 border-t pt-2.5 text-xs ${borderCol} ${accent}`}>{codeMsg}</p>
      </section>

      <section className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
        <h3 className="font-editorial text-lg font-semibold">直到响奏那未命名曲. 的静音留座</h3>
        <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
          除了三对在群里大大方方撒糖的小情侣和热热闹闹过过生日的寿星 For Seies 之外，角落里总还有像“直到响奏那未命名曲.”这样安静挂着头像、平时只替高中妹妹和小小学生轻声收两句叮嘱、提醒夜深少喝冰饮的好心邻座。
        </p>

        <div className="mt-4 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-23')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${accent}`}
          >
            读依劲×满天星早起碰瓷章 →
          </button>
          <button
            type="button"
            onClick={() => onOpenStory('kodo-story-24')}
            className={`text-xs underline underline-offset-4 cursor-pointer ${muted} hover:text-current`}
          >
            读 For Seies 寿星章 →
          </button>
        </div>
      </section>
    </div>
  );
}
