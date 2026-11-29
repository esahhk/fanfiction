import { ArrowLeft, BookOpen, FileText, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface MemosArchivePageProps {
  isNightTheme: boolean;
  onBackToPortal: () => void;
  onOpenStory: () => void;
}

interface MemoExhibit {
  id: 'xuemo' | 'tinglin' | 'xiaxiang';
  author: string;
  appSource: string;
  fileHint: string;
  imageSrc: string;
  imageAlt: string;
  memoTitle: string;
  timeLabel: string;
  genreTag: string;
  transcript: string[];
  storyCommentary: string;
  groupReactions: { sender: string; text: string }[];
}

interface LocalDraftNote {
  id: string;
  author: string;
  title: string;
  body: string;
  savedAt: string;
}

const MEMO_EXHIBITS: MemoExhibit[] = [
  {
    id: 'xuemo',
    author: '血魔',
    appSource: '来自 vivo 便签',
    fileHint: '原图文件名 E9F2...（夜半发疯打字存档）',
    imageSrc: '/assets/aistudio/E9F2D63611C7FB15965676CD6529C25A_637cc84a.png',
    imageAlt: '血魔的 vivo 便签截图，首行写着猫猫和烬缄，后面连着二十多行密密麻麻的砰字',
    memoTitle: '《无题（精神状态稳定版）》',
    timeLabel: '周末深夜 00:14',
    genreTag: '纯发癫 / 复制粘贴现场',
    transcript: [
      '猫猫和烬缄砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰砰……',
      '（整整二十八行密集且毫无标点停顿的“砰”字铺满整张 vivo 便签导出长图。）',
    ],
    storyCommentary:
      '群里所有人原本以为血魔周六晚上突然甩一张竖长白底截图进群，是终于把拖了两周的新章写完发来校对，结果点开原图放大一看，只有第一行开头五个字是“猫猫和烬缄”，下面整页纸密密麻麻全是撞墙撒欢式的“砰”。问她为啥这样，她理直气壮回了一句：“刚听猫猫发糖清唱加烬缄嘴硬护短，脑子里只剩这两个字在打鼓，顺手发出来凑数算本周更新了！”',
    groupReactions: [
      { sender: '猫猫', text: '？？？？？？血魔你半夜三更不写数学也不写正经大纲，在便签里放鞭炮呢？！' },
      { sender: '烬缄', text: '……把后面那六百多个“砰”字删了去写你的初三化学。' },
      { sender: 'winx/故事书', text: '笑死，按照平均一个字一块钱计算，血魔这篇“砰”字长篇价值六百七十块（正好 670 块！）' },
      { sender: '大粪缠绕', text: '数不过来啦！！像过年门口放的一整挂小鞭炮！！' },
    ],
  },
  {
    id: 'tinglin',
    author: '亭林',
    appSource: '手机便签 · 未分类',
    fileHint: '原图文件名 90DA...（晚上 10:20 灵光乍现版）',
    imageSrc: '/assets/aistudio/90DA557761FB868BB6575AF5C81361AB_c035d462.png',
    imageAlt: '亭林晚上10点20分在便签中写的《小孩瓢虫雷迪pa》大纲与开篇正文截图',
    memoTitle: '小孩瓢虫雷迪pa',
    timeLabel: '今天 晚上 10:20 · 未分类',
    genreTag: '跨界 PA / 情绪怪兽刀子预备',
    transcript: [
      '桀桀桀我来写刀子了，本篇澪是情绪怪兽请注意！！！然后mfy是龙米可幻奇持有人，只有25的大家知道。ena是羊持有人，mzk是狐持有人。knd是孔雀持有人，孔雀米可幻奇由于天意的大手子也是在破损的状态好吧',
      '和真冬确定关系已经好多年了呢',
      '奏和真冬都非常的想要一个孩子。但真冬却为此略有一些焦虑，两人能够拥有一个健康孩子的渠道无非就是领养或试管，但两人都因为超级英雄的身份而无法放心下来，而能够领养的健康孩子更是凤毛麟角。',
      '在这种情绪下，奏动用了孔雀米可幻奇。',
      '澪诞生了。从外观上来看，她同正常的孩子没有什么差别，奏把她带到了真冬面前。',
      '“真冬，今天我在福利院领养到了这个孩子哦，她叫澪。”',
    ],
    storyCommentary:
      '典型的亭林深夜十点半备忘录风格——开头第一句还在“桀桀桀我来写刀子了”像反派得意笑，紧接着往下三段直接踩死油门切进“破损的孔雀米可幻奇制造出情绪怪兽孩子”的狠心设定，连最后那句笑着撒谎的“今天我在福利院领养到了这个孩子”都精准刺在 25 时角色最疼的软肋上。',
    groupReactions: [
      { sender: '血魔', text: '救命啊开头那个“桀桀桀”我还以为要看搞笑日常，怎么看到最后一行眼眶凉飕飕的！' },
      { sender: '祈', text: '动用破损的孔雀……奏是真能背着所有人一声不吭做这种决定的人。' },
      { sender: 'bdcs', text: '前一秒桀桀桀，后一秒领养情绪怪兽。悲哀啊。' },
    ],
  },
  {
    id: 'xiaxiang',
    author: '遐想',
    appSource: '来自荣耀笔记',
    fileHint: '原图文件名 BE82...（标题欺诈刀片实录）',
    imageSrc: '/assets/aistudio/BE8202DDCA74297C6EC3199F49BAC572_78fbd19d.png',
    imageAlt: '遐想在荣耀笔记中写的《温馨小剧情🫰》截图，前段写瑞希沐安吃薯条看MMJ，结尾绘名去墓园放薯条和花',
    memoTitle: '温馨小剧情 🫰',
    timeLabel: '海外午后课间随手写',
    genreTag: '标题诈骗 / 高浓度粉毛刀片',
    transcript: [
      '瑞希和沐安趁着绘名出去逛街买了几份薯条回来，然后打开电视机开始边吃薯条边一起追mmj',
      '傍晚，绘名回来看见茶几上空着的薯条盒和还在播放mmj演唱会视频的电视机，叹了口气，随后便收拾起来',
      '等收拾完后，绘名觉得还缺点什么，随后回到房间拿出她、瑞希和沐安的合照，照片上三人笑的很开心，绘名想起拍照时父子俩的嬉闹，忍不住笑了出来，只是笑着笑着就哭了',
      '随后她抹了一把眼泪，再次出门买了几盒薯条，顺便买了几束花。随后来到一个墓园，在瑞希和沐安的牌位前将东西放好，又站在原地看了许久墓碑，才终于回家',
    ],
    storyCommentary:
      '全群公认最恶劣也最让人毫无防备的一张备忘录截图。远在异国倒时差的遐想平时一星期只在群里说三句话，那天趁课间默默往群里丢了这张标题挂着《温馨小剧情 🫰》还带个比心手指的荣耀笔记长图——前半段还真的以为是逛街回家看演唱会吃薯条的甜品日常，直到倒数第五行“墓园”两个字砸下来，大群沉默了整整三分钟。',
    groupReactions: [
      { sender: '大粪缠绕', text: '呜哇！！为什么叫温馨小剧情啊我点进来的时候还高高兴兴啃面包呢！！' },
      { sender: '猫猫', text: '你那个比心表情“🫰”简直是诈骗犯作案工具啊遐想！！还我刚才笑出声的前十秒钟！！' },
      { sender: '亭林', text: '高，实在是高。先让读者笑，拿完茶几薯条盒直接切到墓园放新薯条，这段衔接转折我服气。' },
      { sender: '遐想', text: '（六小时后上完课上线回了一句）嘿嘿，比心🫰。写完正好去食堂买份薯条。' },
    ],
  },
];

const MEMO_STORAGE_KEY = 'yehang_local_memos_v1';

export function MemosArchivePage({
  isNightTheme,
  onBackToPortal,
  onOpenStory,
}: MemosArchivePageProps) {
  const [selectedId, setSelectedId] = useState<'all' | 'xuemo' | 'tinglin' | 'xiaxiang'>('all');
  const [draftAuthor, setDraftAuthor] = useState('血魔');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [localDrafts, setLocalDrafts] = useState<LocalDraftNote[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(MEMO_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(localDrafts));
    } catch {
      // ignore storage errors
    }
  }, [localDrafts]);

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const title = draftTitle.trim() || '未命名备忘录草稿';
    const body = draftBody.trim();
    if (!body) return;
    const now = new Date();
    const savedAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setLocalDrafts((prev) => [
      {
        id: `memo-${Date.now()}`,
        author: draftAuthor,
        title,
        body,
        savedAt,
      },
      ...prev,
    ]);
    setDraftTitle('');
    setDraftBody('');
  };

  const handleDeleteDraft = (id: string) => {
    setLocalDrafts((prev) => prev.filter((item) => item.id !== id));
  };

  const visibleExhibits =
    selectedId === 'all'
      ? MEMO_EXHIBITS
      : MEMO_EXHIBITS.filter((item) => item.id === selectedId);

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const btnPrimary = isNightTheme
    ? 'bg-[#C88E83] text-[#141311] hover:bg-[#D9A79D]'
    : 'bg-[#8F3D38] text-[#F4EFE6] hover:bg-[#732F2B]';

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
              去读《vivo便签、瓢虫雷迪PA与“温馨小剧情”》 →
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className={`font-code text-[11px] uppercase tracking-widest ${muted}`}>
                MEMO MANUSCRIPTS · 血魔 / 亭林 / 遐想 三人手机备忘录原件
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                深夜备忘录写文馆
              </h1>
              <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed ${muted}`}>
                群里三位主力作者在不开文档、不设大纲的时候，摸出各自手机便签写下来的三份原汁原味草稿：血魔（e9）的二十八行连环“砰”、亭林（90 开头）的瓢虫雷迪情绪怪兽刀，还有遐想（be）拿来骗哭全群的《温馨小剧情 🫰》。
              </p>
            </div>

            {/* Author filter tabs */}
            <div role="tablist" aria-label="按作者筛选备忘录" className={`inline-flex border text-xs rounded-[2px] ${borderCol}`}>
              {(
                [
                  { id: 'all', label: '全部三人 (3)' },
                  { id: 'xuemo', label: '血魔 · vivo便签' },
                  { id: 'tinglin', label: '亭林 · 瓢虫雷迪PA' },
                  { id: 'xiaxiang', label: '遐想 · 温馨小剧情' },
                ] as const
              ).map((tab) => {
                const active = selectedId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedId(tab.id)}
                    className={`px-3 py-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                      active ? `${btnPrimary} font-medium` : `${muted} hover:text-current`
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Exhibits List: Side-by-Side Original Phone Screenshot & Annotated Transcript */}
        <section aria-label="三人备忘录原件陈列" className="mt-10 space-y-14">
          {visibleExhibits.map((memo, index) => (
            <article
              key={memo.id}
              className={`border-b pb-14 last:border-b-0 ${borderCol}`}
            >
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr] lg:gap-12 items-start">
                {/* Original Memo Image Frame */}
                <figure>
                  <div className={`border p-2 ${borderCol} bg-white dark:bg-[#1E1C19]`}>
                    <img
                      src={memo.imageSrc}
                      alt={memo.imageAlt}
                      className="w-full h-auto block"
                    />
                  </div>
                  <figcaption className={`mt-2 font-code text-[11px] leading-relaxed ${muted}`}>
                    原图 {String(index + 1).padStart(2, '0')} · {memo.fileHint}
                  </figcaption>
                </figure>

                {/* Annotated Transcription & Reactions */}
                <div className="space-y-6">
                  <div>
                    <div className={`flex flex-wrap items-center gap-2 font-code text-xs ${muted}`}>
                      <span className={`font-ui font-semibold ${accent}`}>{memo.author}</span>
                      <span>/</span>
                      <span>{memo.appSource}</span>
                      <span>/</span>
                      <span>{memo.timeLabel}</span>
                      <span>/</span>
                      <span className="font-ui">{memo.genreTag}</span>
                    </div>

                    <h2 className="mt-2 font-editorial text-2xl font-semibold sm:text-3xl">
                      {memo.memoTitle}
                    </h2>
                  </div>

                  {/* Verbatim Transcription Block */}
                  <div className={`border p-5 sm:p-6 rounded-[2px] ${borderCol} ${cardBg}`}>
                    <div className={`flex items-center gap-2 border-b pb-2.5 text-xs ${borderCol} ${muted}`}>
                      <FileText className={`h-3.5 w-3.5 ${accent}`} aria-hidden="true" />
                      <span>备忘录原文字帖录</span>
                    </div>
                    <div className="mt-4 space-y-3 font-editorial text-[16px] leading-[1.9]">
                      {memo.transcript.map((para, pIdx) => (
                        <p key={pIdx} className="break-all">
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Literary / Group Context Note */}
                  <div className="space-y-2">
                    <p className={`inline-flex items-center gap-1.5 text-xs font-medium ${accent}`}>
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>来龙去脉与读者后遗症</span>
                    </p>
                    <p className="text-sm leading-[1.85] opacity-90">{memo.storyCommentary}</p>
                  </div>

                  {/* Reactions */}
                  <div className={`border-t pt-4 ${borderCol}`}>
                    <p className={`font-code text-[11px] uppercase tracking-wider ${muted}`}>
                      群文件上传后当日聊天实况
                    </p>
                    <div className="mt-3 space-y-2.5">
                      {memo.groupReactions.map((r, rIdx) => (
                        <div key={rIdx} className="text-sm leading-relaxed">
                          <span className={`font-medium mr-2 ${accent}`}>{r.sender}：</span>
                          <span>{r.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Interactive Local Memo Scratchpad */}
        <section
          aria-label="备忘录随手草稿箱"
          className={`mt-10 border-t-2 pt-10 grid grid-cols-1 gap-8 lg:grid-cols-[5fr_7fr] ${borderCol}`}
        >
          <div>
            <p className={`font-code text-[11px] uppercase tracking-widest ${muted}`}>
              LOCAL SCRATCHPAD · 备忘录试验栏
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold">也写一段手机便签存着</h2>
            <p className={`mt-2 text-xs leading-relaxed ${muted}`}>
              无论是像血魔一样发泄式敲满屏感叹词、像亭林一样趁晚上十点二十记一个冷门 PA 脑洞，还是像遐想一样挂个温和标题藏半把小刀子，写完会留在本地浏览器里。
            </p>

            <form onSubmit={handleSaveDraft} className="mt-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="memo-author" className={`block text-xs mb-1 ${muted}`}>
                    借用署名人
                  </label>
                  <select
                    id="memo-author"
                    value={draftAuthor}
                    onChange={(e) => setDraftAuthor(e.target.value)}
                    className={`w-full rounded-[2px] border px-2.5 py-1.5 text-xs bg-transparent ${borderCol}`}
                  >
                    <option value="血魔">血魔（vivo 便签风）</option>
                    <option value="亭林">亭林（深夜未分类风）</option>
                    <option value="遐想">遐想（标题欺诈风）</option>
                    <option value="猫猫">猫猫（歌词随手记）</option>
                    <option value="winx/故事书">winx/故事书（摸鱼吐槽风）</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="memo-title" className={`block text-xs mb-1 ${muted}`}>
                    便签标题
                  </label>
                  <input
                    id="memo-title"
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="例如：温馨日常（才怪）"
                    className={`w-full rounded-[2px] border px-2.5 py-1.5 text-xs bg-transparent ${borderCol}`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="memo-body" className={`block text-xs mb-1 ${muted}`}>
                  正文片段
                </label>
                <textarea
                  id="memo-body"
                  rows={4}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  placeholder="随便写两句设定、台词或者今天碰到的 67 巧合……"
                  className={`w-full rounded-[2px] border px-3 py-2 text-sm bg-transparent leading-relaxed ${borderCol}`}
                />
              </div>

              <button
                type="submit"
                className={`rounded-[2px] px-4 py-2 text-xs font-medium cursor-pointer transition-colors ${btnPrimary}`}
              >
                保存进便签簿
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <h3 className={`font-editorial text-lg font-semibold border-b pb-2 ${borderCol}`}>
              已收进便签簿的草稿（{localDrafts.length}）
            </h3>

            {localDrafts.length === 0 ? (
              <p className={`text-sm py-8 border border-dashed text-center ${borderCol} ${muted}`}>
                这里暂时还空着——在左边写两句话丢进来试试看吧。
              </p>
            ) : (
              <div className="space-y-4">
                {localDrafts.map((item) => (
                  <article key={item.id} className={`border p-4 rounded-[2px] ${borderCol} ${cardBg}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className={`text-xs font-semibold ${accent}`}>{item.author}</span>
                        <span className="font-editorial text-base font-semibold">{item.title}</span>
                        <span className={`font-code text-[11px] ${muted}`}>{item.savedAt}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteDraft(item.id)}
                        aria-label={`删除草稿 ${item.title}`}
                        className={`p-1 cursor-pointer hover:text-current ${muted}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-2.5 text-sm leading-[1.85] whitespace-pre-wrap">{item.body}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
