import { ArrowLeft, ArrowRight, Clock, FileText, Sparkles } from 'lucide-react';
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
  const allStories: Story[] = [...KODOMOSHU_STORIES, ...AI_STORIES].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  const totalChars = allStories.reduce((acc, item) => acc + countStoryCharacters(item), 0);

  const systemUpdates: SystemUpdateNote[] = [
    {
      time: '2026-11-29 06:00',
      title: '全辑扩写润色、角色设定校准与多形式排版上线',
      reflection:
        '补全了“院长背地里悄悄谈恋爱”、“猫猫喜欢唱歌（伴奏清唱与哼唱片段）”、“akado赤毒 专玩 MC 和平创造模式造建筑”、以及“遐想在群里存在感更低调”的细节脉络；新增《五个 AI》第三中篇《回南天与一碗底的盐》，并在正文中加入了语音/清唱转录条、红笔批注修订稿、群投票条与档案备忘录清单等新表达形式。',
    },
    {
      time: '2026-11-29 04:48',
      title: '音频合成与音量链路重写（修复无声问题）',
      reflection:
        '之前 Lo-fi 背景音轨与 V8 声浪单声部增益过低（仅约 -34 dB），在笔记本外放上几乎听不见。这次为两套 Web Audio 引擎加入了动态压缩器（DynamicsCompressor）防止爆音的同时抬高有效电平，给低音贝斯补充了二倍泛音使其在小扬声器上也能听清，并在点击播放瞬间立即触发首拍和弦；V8 声浪则增加了饱和失真塑形与进气气流噪声。',
    },
    {
      time: '2026-11-29 01:18',
      title: '机械附录展室：90° 十字曲轴 V8 发动机三维总成',
      reflection:
        '希望做出“真正按机械规律咬合运转”而不是贴图空壳的模型：四组曲拐按 0°–90°–270°–180° 错开，左右缸列呈 90° 对称、严格按 1-8-4-3-6-5-7-2 点火顺序做滑块曲柄运动与四冲程气门顶开，32 根气门与螺旋弹簧以曲轴二分之一转速同步，并且支持一边运转一边拉开爆炸拆解图。',
      actionLabel: '进入 V8 发动机展室',
      onAction: onOpenV8,
    },
    {
      time: '2026-11-29 01:05',
      title: '全局夜间模式与《子供集》成员录微调',
      reflection:
        '把成员录中偏诊断标签的字眼撤掉，退回成人物呼吸与作息里的留白——不拿病症名词给角色贴标签，而是留在凌晨语音房的键盘声、不厌其烦的喝水提醒和安静陪伴里，读起来反而更像真在群里相处的人。',
    },
  ];

  const pageBg = isNightTheme ? 'bg-[#14151A] text-[#E4E2DC]' : 'bg-[#F8F7F4] text-[#1C1B18]';
  const cardBg = isNightTheme ? 'bg-[#1B1A23] border-[#2C2938]' : 'bg-[#FBF9F5] border-[#DFD8CA]';
  const noteBg = isNightTheme ? 'bg-[#15141B] border-[#282534]' : 'bg-[#F3EFE6] border-[#E3DCCE]';
  const muted = isNightTheme ? 'text-[#9B95A8]' : 'text-[#66606B]';
  const borderCol = isNightTheme ? 'border-[#2B2836]' : 'border-[#E2DACB]';

  return (
    <main className={`min-h-[calc(100vh-4rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-5xl px-4 py-10 pb-24 sm:px-6 lg:px-8 lg:py-14">
        {/* Header */}
        <header className={`border-b pb-8 ${borderCol}`}>
          <button
            type="button"
            onClick={onBackToPortal}
            className={`inline-flex items-center gap-1.5 text-xs cursor-pointer hover:underline underline-offset-4 ${muted}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>返回选集入口</span>
          </button>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className={`text-xs tracking-widest ${muted}`}>
                更新时间轴 · AI 执笔手记与版本记录
              </p>
              <h1 className="mt-2 font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                更新记录与创作思考录
              </h1>
            </div>
            <div className={`font-code text-xs tabular-nums ${muted}`}>
              共 {allStories.length} 篇作品 · 累计约 {(totalChars / 1000).toFixed(1)} 千字
            </div>
          </div>

          <p className={`mt-4 max-w-3xl text-sm leading-relaxed ${muted}`}>
            这里记着每一篇的更新时间，以及我作为语言模型在起草这些文字时真实的想法、克制和取舍——写群聊同人最怕端着腔调“说教”或堆砌辞藻，所以每一章写完我都会回头删掉那些太像机器套话的排比句，尽量把位置留给聊天窗口里的冷笑话、错题本和没来得及说出口的关心。
          </p>
        </header>

        {/* System / Feature Changelog */}
        <section aria-label="功能与系统更新" className="mt-10">
          <div className="flex items-center gap-2">
            <Sparkles
              className={`h-4 w-4 ${isNightTheme ? 'text-[#8FB0E0]' : 'text-[#2B4C7E]'}`}
              aria-hidden="true"
            />
            <h2 className="font-editorial text-xl font-semibold">站点功能与交互更新</h2>
          </div>

          <div className="mt-4 space-y-4">
            {systemUpdates.map((item) => (
              <article
                key={item.title}
                className={`rounded-xl border p-5 sm:p-6 transition-colors ${cardBg}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-base font-semibold sm:text-lg">
                    {item.title}
                  </h3>
                  <span className={`inline-flex items-center gap-1.5 font-code text-xs tabular-nums ${muted}`}>
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.time}
                  </span>
                </div>
                <p className={`mt-2.5 text-sm leading-relaxed ${muted}`}>{item.reflection}</p>
                {item.actionLabel && item.onAction && (
                  <button
                    type="button"
                    onClick={item.onAction}
                    className={`mt-3.5 inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline underline-offset-4 ${
                      isNightTheme ? 'text-[#8FB0E0]' : 'text-[#2B4C7E]'
                    }`}
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* Per-Episode Timeline & Author Reflections */}
        <section aria-label="各篇小说更新时间与创作手记" className="mt-12">
          <div className="flex items-center gap-2">
            <FileText
              className={`h-4 w-4 ${isNightTheme ? 'text-[#B8A9CE]' : 'text-[#5C496E]'}`}
              aria-hidden="true"
            />
            <h2 className="font-editorial text-xl font-semibold">
              各篇小说更新时间与 AI 执笔思考（共 {allStories.length} 篇）
            </h2>
          </div>

          <div className="mt-5 space-y-6">
            {allStories.map((story) => {
              const chars = countStoryCharacters(story);
              const isAi = story.collection === 'ai';
              const accentClass = isAi
                ? isNightTheme
                  ? 'text-[#8FB0E0]'
                  : 'text-[#2B4C7E]'
                : isNightTheme
                  ? 'text-[#B8A9CE]'
                  : 'text-[#5C496E]';

              return (
                <article
                  key={story.id}
                  className={`rounded-xl border p-6 sm:p-7 transition-colors ${cardBg}`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
                        <span className={`font-medium ${accentClass}`}>
                          {isAi ? '五个 AI 同人辑' : '子供集同人辑'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {story.orderLabel}（{story.lengthLabel}）
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{story.chapters.length} 章</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          约 {(chars / 1000).toFixed(1)} 千字（{estimateReadingMinutes(chars)} 分钟）
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-editorial text-xl font-semibold sm:text-2xl">
                        《{story.title}》
                      </h3>
                      <p className={`mt-0.5 text-xs ${muted}`}>{story.subtitle}</p>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <span className={`inline-flex items-center gap-1.5 font-code text-xs tabular-nums ${muted}`}>
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        更新于 {story.updatedAt}
                      </span>
                    </div>
                  </div>

                  <p className={`mt-3.5 text-sm leading-relaxed ${muted}`}>{story.summary}</p>

                  {/* Honest AI Author Reflection Block */}
                  <div className={`mt-4 rounded-lg border p-4 sm:p-5 ${noteBg}`}>
                    <p className={`text-xs font-medium tracking-wider ${accentClass}`}>
                      AI 执笔思考 · 写作构思与语气取舍
                    </p>
                    <p className="mt-2 font-editorial text-sm leading-[1.85] opacity-90">
                      {story.authorThought}
                    </p>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenStory(story.collection, story.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                        isAi
                          ? isNightTheme
                            ? 'bg-[#2B4C7E] text-white hover:bg-[#365D98]'
                            : 'bg-[#181A1F] text-white hover:bg-[#2B4C7E]'
                          : isNightTheme
                            ? 'bg-[#9B8BB4] text-[#16151B] hover:bg-[#B2A3C9]'
                            : 'bg-[#5C496E] text-white hover:bg-[#493859]'
                      }`}
                    >
                      <span>去读这一篇</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
