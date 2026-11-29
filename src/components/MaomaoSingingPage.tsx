import { ArrowLeft, Mic, Music, Pause, Play, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CAT_CLIPS, catSingingSynth } from '../audio/catSingingSynth';

interface MaomaoSingingPageProps {
  isNightTheme: boolean;
  onBackToPortal: () => void;
  onOpenStory: () => void;
}

interface ClipDetails {
  id: string;
  tag: string;
  title: string;
  timeStamp: string;
  durationLabel: string;
  waveformBars: number[];
  lyrics: string;
  contextNote: string;
  comments: { sender: string; text: string }[];
}

const CLIP_DETAILS: ClipDetails[] = [
  {
    id: 'clip-600-7s',
    tag: '原始语音截图第 1 条',
    title: '早上 6:00 · 第一条试音清唱（7"）',
    timeStamp: '6:00 AM',
    durationLabel: '7"',
    waveformBars: [10, 14, 22, 16, 28, 20, 14, 18, 12],
    lyrics:
      '“（吸气清嗓声）……咳，早安——今天六点钟起床居然不困，趁着家里还没醒，先给某人唱两句清醒版前奏试一下麦！”',
    contextNote:
      '猫猫在早晨六点刚睡醒坐起来发出的 7 秒短语音，刚开麦时还有一点点刚起床的低哑气音，唱到后两拍突然拔高接了个笑场。因为刚好发在 6 点 00 分、时长 7 秒，后来被噗噗噗顺手扣成了一个“67”早起打卡梗。',
    comments: [
      { sender: '烬缄', text: '大清早六点零七……你昨晚到底睡了几个小时。嗓子没润先喝两口温水。' },
      { sender: '噗噗噗', text: '重点难道不是早上 6 点 + 7 秒 = 硬凑一个 67 吗？！头号猫猫好准时' },
      { sender: '大粪缠绕', text: '好早呀！！我六点半才睁眼爬起来找红领巾呢' },
    ],
  },
  {
    id: 'clip-600-36s',
    tag: '原始语音截图第 2 条',
    title: '早上 6:00 · 睡醒没开滤镜完整清唱（36"）',
    timeStamp: '6:00 AM',
    durationLabel: '36"',
    waveformBars: [
      12, 18, 24, 15, 22, 30, 19, 14, 26, 21, 16, 29, 24, 18, 12, 20, 27, 22, 16, 24, 19, 15, 21, 13,
    ],
    lyrics:
      '“喂喂这回话筒没喷气吧！听好咯——窗台边风还带一点点凉，昨天写错的三道大题先丢在一旁；等早读铃响过那两排白杨，把没喝完的汽水留给太阳……嘿嘿，末尾这里转音是不是稳多了！”',
    contextNote:
      '发完那条 7 秒试音后紧接着丢进群里的 36 秒清唱长语音。背景隐约有窗外早班公交驶过的轻响和翻页纸声，猫猫故意挑了一段明快舒展的曲调，末尾自己夸自己转音稳得像开嗓半小时，其实刚喝了一口温白开。',
    comments: [
      { sender: '祈', text: '听完这段觉得早起的风都不算太冷了。转音确实很干净。' },
      { sender: 'yukki的bass', text: '六点钟开嗓还能这么亮，我怀疑你晚上在梦里也在背谱子。' },
      { sender: '亭林', text: '早上爬完楼直接被这段清唱唤醒，比黑咖啡顶用十倍！' },
      { sender: '烬缄', text: '……哼得还行。书包拉链拉好，出门骑车戴手套，别光顾着笑。' },
    ],
  },
  {
    id: 'clip-1-duet',
    tag: '秋夜群连麦精华',
    title: '《1》副歌叠唱 · 配 yukki 二手贝斯底拍（18"）',
    timeStamp: '21:43 PM',
    durationLabel: '18"',
    waveformBars: [14, 20, 26, 24, 30, 18, 22, 28, 25, 19, 27, 23, 17, 21, 14],
    lyrics:
      '“[yukki 外放略带打品嗡鸣的四拍底音贝斯前奏]……哪怕只剩下最后一遍排练也要把拍子踩实呀——哎呀滑音这里我跟贝斯一起笑跑调了哈哈哈哈！！”',
    contextNote:
      '十月中旬 yukki的bass 用二手贝斯弹了一段像老拖拉机耕地的前奏，猫猫用电脑外放伴奏直接接唱上去，一嗓子把“车库排练室翻车现场”救成了全群最喜欢的保留曲目。',
    comments: [
      { sender: 'yukki的bass', text: '这辈子没想到我那把二手琴还能被人配出主唱感。' },
      { sender: 'winx/故事书', text: '把后面那声拍桌子大笑剪掉直接拿去参加校广播站海选算了，绝对 67 分以上（不是，绝对第一）' },
      { sender: '院长', text: '已存进群精华，以后团建就拿这首开场。' },
    ],
  },
  {
    id: 'clip-67-meme',
    tag: '群聊洗脑突发片段',
    title: '被“67”梗洗脑后随口瞎编的洗脑小调（11"）',
    timeStamp: '23:12 PM',
    durationLabel: '11"',
    waveformBars: [18, 24, 18, 12, 22, 28, 20, 26, 16, 22, 14],
    lyrics:
      '“六七、六七、打歌打到六十七 combo 突然断键哈哈哈哈——再加一瓶无糖苏打水，今天数学卷子居然正好打了六十七分！！（别笑我！！）”',
    contextNote:
      '那几天全群刚学会拿“67”当接头暗号，猫猫打 PJSK 手滑连断两次 67 combo 又刚好对中模考小测分数，干脆抱着抱枕用两个音来回唱了段十一秒魔性洗脑调。',
    comments: [
      { sender: '当一次福瑞控吧', text: '救命哈哈哈，现在我脑子里打音游一看见 67 combo 耳边就自动循环猫猫这句！' },
      { sender: 'bdcs', text: '数学六十七分还要编成歌大声唱出来。悲哀啊。' },
      { sender: '血魔', text: '哈哈哈哈怎么这么顺口啊，我要写进下一章台词里！' },
    ],
  },
];

export function MaomaoSingingPage({
  isNightTheme,
  onBackToPortal,
  onOpenStory,
}: MaomaoSingingPageProps) {
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [selectedClipId, setSelectedClipId] = useState<string>('clip-600-36s');
  const [requestTitle, setRequestTitle] = useState('夜に駆ける（减慢版清唱）');
  const [requests, setRequests] = useState<string[]>([
    '《1》副歌重录清晰版（yukki 点歌）',
    '《25时》某首纯钢琴哼唱（祈 点歌）',
    '随便唱个“67”版本早安闹铃（噗噗噗 点歌）',
  ]);
  const [customInput, setCustomInput] = useState('');

  useEffect(() => {
    catSingingSynth.setStateListener((clipId) => {
      setActiveClipId(clipId);
    });
    return () => {
      catSingingSynth.setStateListener(undefined);
      catSingingSynth.stop();
    };
  }, []);

  const handleTogglePlay = async (clipId: string) => {
    setSelectedClipId(clipId);
    await catSingingSynth.toggleClip(clipId);
  };

  const handleAddRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    setRequests((prev) => [`${trimmed}（刚写的点歌条）`, ...prev.slice(0, 6)]);
    setRequestTitle(trimmed);
    setCustomInput('');
  };

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const btnPrimary = isNightTheme
    ? 'bg-[#C88E83] text-[#141311] hover:bg-[#D9A79D]'
    : 'bg-[#8F3D38] text-[#F4EFE6] hover:bg-[#732F2B]';

  const currentDetail = CLIP_DETAILS.find((c) => c.id === selectedClipId) ?? CLIP_DETAILS[0];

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
              className={`border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer hover:border-current ${accent}`}
            >
              去读《早上六点的两段语音条与“67”》 →
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className={`font-code text-[11px] uppercase tracking-widest ${muted}`}>
                AUDIO EXHIBIT · LV35 头号猫猫 · 06:00 VOICE LOGS
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                猫猫歌房与六点整语音条存档
              </h1>
              <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed ${muted}`}>
                “头号猫猫”平时爱吐槽也爱唱歌，高兴了哼两句，考完试哼两句，早上六点醒了也往群里丢两条一短一长的语音。点开任意一条语音条，就能听见她的旋律试唱合成与底下群友的实时拆台。
              </p>
            </div>

            <div className={`font-code text-xs tabular-nums ${muted}`}>
              收录 {CAT_CLIPS.length} 段清唱试音 · 含原始 QQ 截图
            </div>
          </div>
        </header>

        {/* Left: Real IMG_0471 Exhibit Frame | Right: Interactive QQ Voice Bars & Lyrics */}
        <section className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[5fr_7fr]">
          {/* Screenshot Exhibit Plate */}
          <div className="space-y-6">
            <figure>
              <div className={`border p-2 ${borderCol}`}>
                <div className="overflow-hidden bg-[#121212]">
                  <img
                    src="/assets/aistudio/IMG_0471_e9b684b1.jpeg"
                    alt="LV35 头号猫猫在早上6点00分发送的7秒和36秒QQ语音消息截图"
                    className="w-full h-auto block"
                  />
                </div>
              </div>
              <figcaption className={`mt-2.5 font-code text-[11px] leading-relaxed ${muted}`}>
                原件档案 IMG_0471 / 早上 6:00 ·「LV35 头号猫猫」连续发出的 7″ 与 36″ 两条语音条（附杯面与音符企鹅挂件气泡）
              </figcaption>
            </figure>

            {/* Quick Interactive Song Request Slip */}
            <div className={`border p-5 rounded-[2px] ${borderCol} ${cardBg}`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-base font-semibold">群点歌便签条</h2>
                <span className={`font-code text-[11px] ${accent}`}>本周主打：{requestTitle}</span>
              </div>

              <form onSubmit={handleAddRequest} className="mt-3 flex gap-2">
                <label htmlFor="maomao-song-input" className="sr-only">
                  输入想听猫猫唱的歌名
                </label>
                <input
                  id="maomao-song-input"
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="留一首想听猫猫哼的歌名…"
                  className={`min-w-0 flex-1 rounded-[2px] border px-3 py-1.5 text-xs bg-transparent focus:outline-none ${borderCol}`}
                />
                <button
                  type="submit"
                  className={`rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors shrink-0 ${btnPrimary}`}
                >
                  贴点歌条
                </button>
              </form>

              <ul className={`mt-4 space-y-1.5 border-t pt-3 text-xs ${borderCol} ${muted}`}>
                {requests.map((item, idx) => (
                  <li key={`${item}-${idx}`} className="flex items-baseline gap-2">
                    <span className="font-code text-[10px] opacity-70">{String(idx + 1).padStart(2, '0')}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Playable Voice Strip List + Active Transcript */}
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-xl font-semibold">可试听清唱语音条</h2>
                <span className={`inline-flex items-center gap-1.5 font-code text-[11px] ${muted}`}>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Web Audio 人声领唱旋律合成</span>
                </span>
              </div>

              <div className={`divide-y border-y ${borderCol}`}>
                {CLIP_DETAILS.map((clip) => {
                  const isPlaying = activeClipId === clip.id;
                  const isSelected = selectedClipId === clip.id;
                  return (
                    <div
                      key={clip.id}
                      className={`py-4 transition-colors ${
                        isSelected ? (isNightTheme ? 'bg-white/[0.02]' : 'bg-black/[0.02]') : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`font-code px-1.5 py-0.5 border text-[10px] ${borderCol} ${accent}`}>
                            {clip.tag}
                          </span>
                          <span className={`font-code text-[11px] ${muted}`}>{clip.timeStamp}</span>
                        </div>
                        <span className={`font-code text-xs tabular-nums ${muted}`}>{clip.durationLabel}</span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setSelectedClipId(clip.id)}
                          className="text-left font-editorial text-base font-semibold cursor-pointer hover:underline underline-offset-4"
                        >
                          {clip.title}
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleTogglePlay(clip.id)}
                          aria-label={isPlaying ? `暂停 ${clip.title}` : `播放 ${clip.title}`}
                          className={`inline-flex items-center gap-1.5 rounded-[2px] px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors shrink-0 ${
                            isPlaying
                              ? btnPrimary
                              : `border ${borderCol} hover:bg-current/5`
                          }`}
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>停一停</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>点击试听</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* QQ-inspired Voice Bar Waveform */}
                      <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                        {clip.waveformBars.map((h, bIdx) => (
                          <span
                            key={bIdx}
                            className={`inline-block w-[3px] transition-all duration-300 ${
                              isPlaying
                                ? isNightTheme
                                  ? 'bg-[#D4A79E] animate-pulse'
                                  : 'bg-[#8F3D38] animate-pulse'
                                : isSelected
                                  ? isNightTheme
                                    ? 'bg-[#969086]'
                                    : 'bg-[#6B655B]'
                                  : 'bg-current opacity-25'
                            }`}
                            style={{ height: `${h}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Clip Lyrics & Group Replies */}
            <article className={`border p-6 rounded-[2px] ${borderCol} ${cardBg}`}>
              <div className="flex items-center gap-2 text-xs font-medium">
                {currentDetail.id === 'clip-600-7s' ? (
                  <Mic className={`h-4 w-4 ${accent}`} aria-hidden="true" />
                ) : (
                  <Music className={`h-4 w-4 ${accent}`} aria-hidden="true" />
                )}
                <span className={accent}>LV35 头号猫猫 · 语音实录与唱词</span>
                <span className={`font-code ml-auto ${muted}`}>{currentDetail.durationLabel}</span>
              </div>

              <h3 className="mt-2 font-editorial text-xl font-semibold">{currentDetail.title}</h3>

              <blockquote className={`mt-4 border-y py-4 font-editorial text-[16px] leading-[1.9] ${borderCol}`}>
                {currentDetail.lyrics}
              </blockquote>

              <p className={`mt-4 text-sm leading-[1.85] ${muted}`}>{currentDetail.contextNote}</p>

              <div className={`mt-5 border-t pt-4 ${borderCol}`}>
                <p className={`font-code text-[11px] uppercase tracking-wider ${muted}`}>
                  群内即时跟帖吐槽
                </p>
                <div className="mt-3 space-y-2.5">
                  {currentDetail.comments.map((c, idx) => (
                    <div key={idx} className="text-sm leading-relaxed">
                      <span className={`font-medium mr-2 ${accent}`}>{c.sender}：</span>
                      <span>{c.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
