import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AI_STORIES } from '../data/aiStories';
import { KODOMOSHU_STORIES } from '../data/kodomoshuStories';
import type { CollectionId, Story } from '../types/story';
import { countStoryCharacters, estimateReadingMinutes } from '../utils/readerUtils';

interface UpdatesPageProps {
  isNightTheme: boolean;
  onOpenStory: (collection: CollectionId, storyId: string) => void;
  onOpenV8: () => void;
  onBackToPortal: () => void;
}

interface SystemUpdateNote {
  time: string;
  title: string;
  reflection: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function UpdatesPage({
  isNightTheme,
  onOpenStory,
  onOpenV8,
  onBackToPortal,
}: UpdatesPageProps) {
  const allStories: Story[] = [...KODOMOSHU_STORIES, ...AI_STORIES];
  const totalChars = allStories.reduce((acc, item) => acc + countStoryCharacters(item), 0);

  const systemUpdates: SystemUpdateNote[] = [
    {
      time: '2026-11-29 19:45',
      title: '全十三篇五千字长篇扩写、三座专属馆页上线与“67”梗实装',
      reflection:
        '把《子供集》原有的长篇壹至玖全部扩写充实到五千字以上，并续写新增《长篇拾·vivo便签、瓢虫雷迪PA与“温馨小剧情”》《长篇拾壹·早上六点的两段语音条与“67”》《长篇拾贰·akado赤毒的MC修仙模组宗门实录》以及《长篇拾叁·半岁之后的冬夜长桌与未完草稿》，一共十三部长篇顺着六月至腊月的真实学期进度流畅衔接。同步单独建起了“猫猫歌房”（带 LV35 头号猫猫 6:00 的 7 秒与 36 秒原图及可点击试唱旋律）、“MC修仙”（和平建筑宗门《子供宗》施工图与趣事抽签）、和“备忘录写文馆”（完整收录血魔 vivo 便签、亭林《小孩瓢虫雷迪pa》与遐想《温馨小剧情 🫰》原图与本地草稿试验箱）。',
    },
    {
      time: '2026-11-29 14:20',
      title: '半年时间线梳理与刊物排版重整',
      reflection:
        '梳理了《子供集》从今年六月末盛夏建群到入冬初霜的时间轴，校准了 winx/故事书 跳脱好玩的聊天语气与整本的日常质感；页面本身也去掉了成套的圆角卡片与装饰图标，换回更像纸本小刊和笔记本的分栏与细分割线。',
    },
    {
      time: '2026-11-29 06:00',
      title: '角色小传完善与多形式正文排版',
      reflection:
        '在正文中交替穿插了语音清唱条、红字校样批注、群投票条与备忘录清点表，把“院长悄悄谈恋爱”、“猫猫喜欢唱歌”与“akado赤毒 专玩 MC 和平创造模式造建筑”融进日常聊天与截图细节里，同时让时差在外的遐想保持更自然低调的存在感。',
    },
    {
      time: '2026-11-29 04:48',
      title: 'Lo-fi 轻音乐与机械声浪输出重写',
      reflection:
        '提高了 Web Audio 合成链路的动态响应和低音二倍泛音比例，让笔记本小扬声器也能清晰听见 Lo-fi 吉他和弦与电钢旋律，点击播放按钮即刻发声，V8 展室同步加入了多缸点火波形与气流噪声。',
    },
    {
      time: '2026-11-29 01:18',
      title: '机械附录展室：90° 十字曲轴 V8 发动机三维总成',
      reflection:
        '用三组不同角度的剖面、1-8-4-3-6-5-7-2 点火顺序的活塞滑块曲柄联动以及半速配气凸轮机构搭起了一台能在页面里边转边拆的 V8 模型，用来当作文集之外的一间小小机械展室。',
      actionLabel: '进入 V8 展室',
      onAction: onOpenV8,
    },
  ];

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const warmAccent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const coolAccent = isNightTheme ? 'text-[#8AAAE0]' : 'text-[#2B4C7E]';

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-10 pb-24 sm:px-6 lg:px-8 lg:py-14">
        {/* Colophon Header */}
        <header className={`border-b-2 pb-8 ${borderCol}`}>
          <button
            type="button"
            onClick={onBackToPortal}
            className={`inline-flex items-center gap-1.5 text-xs cursor-pointer hover:underline underline-offset-4 ${muted}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>回到刊物封面</span>
          </button>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={`font-code text-[11px] uppercase tracking-widest ${muted}`}>
                COLOPHON · 更新记录与执笔手记
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                编后记与每篇更新录
              </h1>
            </div>
            <div className={`font-code text-xs tabular-nums ${muted}`}>
              共 {allStories.length} 篇正文 · 约 {(totalChars / 1000).toFixed(1)} 千字
            </div>
          </div>
        </header>

        {/* Two-column Print Colophon Grid */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[248px_1fr] lg:gap-14">
          {/* Left Sticky Note Rail */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <div className={`border-b pb-5 ${borderCol}`}>
              <h2 className="font-editorial text-base font-semibold">关于这些手记</h2>
              <p className={`mt-2.5 text-xs leading-[1.85] ${muted}`}>
                写完每一篇之后，顺手把当时的思路和删改理由留在这里。写群聊故事最忌讳端着架子讲道理，也不想靠贴标签来凑戏剧冲突；尽量多留给聊天记录里的岔开话题、半夜清唱和写到一半没交出来的草稿纸。
              </p>
            </div>

            <div className={`space-y-2 font-code text-xs ${muted}`}>
              <p>第一辑 · 五个 AI（{AI_STORIES.length} 篇）</p>
              <p>第二辑 · 子供集（{KODOMOSHU_STORIES.length} 篇）</p>
              <p>时间线 · 2026 夏末至初冬（半年）</p>
            </div>
          </aside>

          {/* Right Main Changelog & Story Notes */}
          <div className="space-y-14">
            {/* Revision History */}
            <section aria-label="版式与内容修订记录">
              <h2 className={`border-b pb-3 font-editorial text-xl font-semibold ${borderCol}`}>
                版式与站内修订录
              </h2>

              <div className={`divide-y ${borderCol}`}>
                {systemUpdates.map((item) => (
                  <article key={item.title} className="py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-editorial text-base font-semibold sm:text-lg">
                        {item.title}
                      </h3>
                      <span className={`font-code text-xs tabular-nums ${muted}`}>
                        {item.time}
                      </span>
                    </div>
                    <p className={`mt-2.5 text-sm leading-[1.85] ${muted}`}>{item.reflection}</p>
                    {item.actionLabel && item.onAction && (
                      <button
                        type="button"
                        onClick={item.onAction}
                        className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline underline-offset-4 ${coolAccent}`}
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>

            {/* Per-Story Timeline & Writer Thinking */}
            <section aria-label="各篇更新时间与执笔手记">
              <h2 className={`border-b pb-3 font-editorial text-xl font-semibold ${borderCol}`}>
                各篇更新时间与执笔思考（{allStories.length} 篇）
              </h2>

              <div className={`divide-y ${borderCol}`}>
                {allStories.map((story) => {
                  const chars = countStoryCharacters(story);
                  const isAi = story.collection === 'ai';
                  const accent = isAi ? coolAccent : warmAccent;

                  return (
                    <article key={story.id} className="py-7">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                        <div className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
                          <span className={`font-medium ${accent}`}>
                            {isAi ? '五个 AI 辑' : '子供集辑'}
                          </span>
                          <span aria-hidden="true">/</span>
                          <span>
                            {story.orderLabel}（{story.lengthLabel}）
                          </span>
                          <span aria-hidden="true">/</span>
                          <span className="font-code tabular-nums">
                            {story.chapters.length} 章 · 约 {(chars / 1000).toFixed(1)}k 字（
                            {estimateReadingMinutes(chars)} 分钟）
                          </span>
                        </div>

                        <span className={`font-code text-xs tabular-nums shrink-0 ${muted}`}>
                          更新 {story.updatedAt}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-4">
                        <div>
                          <h3 className="font-editorial text-xl font-semibold sm:text-2xl">
                            《{story.title}》
                          </h3>
                          <p className={`mt-0.5 text-xs ${muted}`}>{story.subtitle}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenStory(story.collection, story.id)}
                          className={`inline-flex items-center gap-1 border-b border-current/40 pb-0.5 text-xs font-medium cursor-pointer transition-colors hover:border-current ${accent}`}
                        >
                          <span>翻到这一篇</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <p className={`mt-3 text-sm leading-relaxed ${muted}`}>{story.summary}</p>

                      {/* Quiet Open Editorial Margin Note (No Nested Box Card) */}
                      <div className={`mt-4 border-t border-dashed pt-3 ${borderCol}`}>
                        <p className="font-editorial text-sm leading-[1.85] opacity-90">
                          <span className={`font-ui text-xs font-medium not-italic mr-2 ${accent}`}>
                            执笔手记：
                          </span>
                          {story.authorThought}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
